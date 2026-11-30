import { PhysicalPosition, PhysicalSize } from "@tauri-apps/api/dpi";
import { WebviewWindow } from "@tauri-apps/api/webviewWindow";
import { AnimatableObject, AnimatableParams, createAnimatable } from "animejs";
import { WindowOptions } from "../types";
import { arrayForm, defaultEasing, Input, Position, Size } from '../utils/values'
import { emit, TauriEvent } from "@tauri-apps/api/event";

export default class CustomWindow {
  webview: WebviewWindow;
  movable: boolean = true;
  grabbed: boolean = false;

  private _size: PhysicalSize;
  private _position: PhysicalPosition;
  private _posAnimatable: AnimatableObject;
  private _sizeAanimatable: AnimatableObject;
  // private _needsUpdate = false;
  private _hasFinishedRectUpdate: boolean = true;

  private _defaultOptions: Omit<WindowOptions, 'id'> = {
    x: 100,
    y: 100,
    width: 300,
    height: 200,
    movable: true,
  }

  /** Animate the position of this {@link CustomWindow} */
  set position(options: Input<Position>) {
    const [ duration, ease, x, y ] = arrayForm(options);
    this._posAnimatable.x(x, duration, ease);
    this._posAnimatable.y(y, duration, ease);
  }

  /** Animate the size of this {@link CustomWindow} */
  set size(options: Input<Size>) {
    const [ duration, ease, width, height ] = arrayForm(options);
    this._sizeAanimatable.width(width, duration, ease);
    this._sizeAanimatable.height(height, duration, ease);
  }

  /** Animate the position of this {@link CustomWindow} to its center */
  set center(options: Input<Position>) {
    const [ duration, ease, x, y ] = arrayForm(options);
    const { width, height } = this.size;
    this.position = {
      x: x - width / 2,
      y: y - height / 2,
      duration,
      ease
    }
  }
  
  /** Animate the size of this {@link CustomWindow} acording to the center of the window */
  set centerSize(options: Input<Size>) {
    const [ duration, ease, newWidth, newHeight ] = arrayForm(options);
    this.size = options;
    this.position = {
      x: this.position.x + (this.size.width - newWidth) / 2,  
      y: this.position.y + (this.size.height - newHeight) / 2,
      duration,
      ease
    }
  }

  /** Get the size of this {@link CustomWindow} */
  get size(): PhysicalSize { return this._size; }

  /** Get the position of this {@link CustomWindow} */
  get position(): PhysicalPosition { return this._position; }

  get center(): Position {
    return {
      x: this.position.x + this.size.width / 2,
      y: this.position.y + this.size.height / 2,
    }
  }


  constructor(options: Partial<WindowOptions>) {
    const { id, width, height, x, y, webview, movable } = Object.assign({}, this._defaultOptions, options);

    this._size = new PhysicalSize(width, height);
    this._position = new PhysicalPosition(x, y);
    this.movable = movable ?? true;

    if (!webview) {
      this.webview = new WebviewWindow('view' + id, {
        // url: 'https://example.org/',
        url: window.location.href,
        decorations: false,
        visible: false,
        transparent: true,
        resizable: false,
        width,
        height,
        x,
        y,
        
      });
    }
    else {
      this.webview = webview;
      this._onCreation(); //Trigger the creation as the windowWebview is technicaly created
    }

    this.webview.once(TauriEvent.WINDOW_CREATED, this._onCreation.bind(this));
    // this.webview.listen(TauriEvent.WINDOW_MOVED, this._onMove.bind(this));
    this.webview.once('tauri://error', this._onError.bind(this));

    const commonAnimatableParams: AnimatableParams = {
      modifier: v => +v.toFixed(0),
      ease: defaultEasing,
      // ease: spring({ bounce: 0.5, duration: 400 }),
      
      // onBegin(self) {
      //   self.fps = 30
      // },
      // onRender: _ => this._needsUpdate = true,
      // onBegin: _ => this._needsUpdate = true,
      // onComplete: _ => this._needsUpdate = false
      // onComplete: _ => setTimeout(() => this._needsUpdate = false, 1000)
    };

    this._posAnimatable = createAnimatable(this._position, {
      x: 1000,
      y: 1000,
      ...commonAnimatableParams,
    });

    this._sizeAanimatable = createAnimatable(this._size, {
      width: 1000,
      height: 1000,
      ...commonAnimatableParams,
    });
  }

  isMouseIntersecting(mouse: Position): boolean {

    return this._position.x <= mouse.x && mouse.x <= this._position.x + this._size.width
        && this._position.y <= mouse.y && mouse.y <= this._position.y + this._size.height
  }


  update() {
    // if (!this._needsUpdate) return;
    // console.log('UPDATE');

    const { x, y } = this.position;
    const { width, height } = this.size;

    emit('set_window_rect', {
      label: this.webview.label,
      rect: [x, y, width, height]
    })
  }

  private _onCreation() {
    //   this.centerSize = [150, 150]
  }

  private _onError(_e: unknown) {

  }


  onDrag(mouse: Position) {
    this.center = mouse;
    // this.center = {
    //   x: mouse.x,
    //   y: mouse.y,
    // };
    // this.update(false)
  }
}