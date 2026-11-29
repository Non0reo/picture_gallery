import { WindowOptions } from "../types";
import { defaultMouse, Position } from '../utils/values';
import CustomWindow from "./window";

export default class WindowsManager {
  windows: CustomWindow[] = [];
  
  private _grabbedWindow: CustomWindow | null = null;
  private _mouse: Position = defaultMouse;
  

  declareCustomWindow(webviewWindowOptions?: Partial<WindowOptions>, addToManager: boolean = true) {
    const newId: string = 'view' + this.windows.length;
    const customWindowOptions = Object.assign({ id: newId }, webviewWindowOptions)

    const customWindow = new CustomWindow(customWindowOptions);
    if (addToManager) this.windows.push( customWindow );
    return customWindow;
  }

  removeAll() {
    this.windows.forEach(async window => window.webview.close())
    this.windows = [];
  }

  /**
   * Used to know if the window manaker should start or stop registering
   * mouse movement to move the selected window
   * @param pressed
   * @returns 
   */
  checkMouseIntersections(pressed: boolean) {

    if (pressed) {
      const window = this.windows.find(window => window.movable && window.isMouseIntersecting(this._mouse));

      if (window) {
        this._grabbedWindow = window;
        window.grabbed = true;
      }
    }
    else {
      this._grabbedWindow = null;
    }

  }

  onMouseMove(mouse: {x: number, y: number}) {
    this._mouse = mouse;
    this._grabbedWindow?.onDrag(mouse);
  }


}