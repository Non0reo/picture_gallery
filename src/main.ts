import './styles.css';

import { PhysicalPosition, PhysicalSize } from '@tauri-apps/api/window';
import { getCurrentWebviewWindow } from '@tauri-apps/api/webviewWindow';
import { createAnimatable, createTimer, engine, Timer } from 'animejs';

import { CustomWindow, WindowsManager } from './windows';
import { ThreeEngine } from './three'
import mainMonitor from './utils/monitor'
import { Database } from './database';
import { listen } from '@tauri-apps/api/event';
import AudioEngine from './audio';

engine.pauseOnDocumentHidden = true;

const currentWebview = getCurrentWebviewWindow();
const deltatimeParagraph = document.getElementById('deltatime') as HTMLParagraphElement;

//@ts-ignore The class auto execute at statup. C'est de la magie la vie
export class PictureGaleryApp {
  
  static panAnimatable = createAnimatable({ x: 0.5, y: 0.5, }, {
    x: 3000,
    y: 3000,
    ease: 'out'
  });

  windowManager: WindowsManager = new WindowsManager();
  timer?: Timer;

  // private _isLeftPressed = false;
  private _mainWebview = currentWebview;
  private _mainCustomWindow?: CustomWindow;
  private _isMainInstance = this._mainWebview.label === 'main';
  private _threeEngine = new ThreeEngine(this._isMainInstance);
  private _audioEngine = new AudioEngine();

  private _startupSize = 1; //It don't work with 0
  
  
  static { new PictureGaleryApp() }

  constructor() {

    this._startup()
      .then(() => {

        // setTimeout(() => {
        //   //This mainWindow uses the CustomWindow object used for animations
        //   this.windowManager.mainWindow.centerSize = {
        //     width: 400,
        //     height: 400,
        //     ease: 'inOutQuint'
        //   }
        // }, 1000);

        // this.windowManager.mainWindow.centerSize = {
        if (!this._mainCustomWindow) return;


        


        if (this._isMainInstance) {

          this._mainCustomWindow.centerSize = {
            // width: 1680,
            // height: 945,
            width: 800,
            height: 800,
            ease: 'inOutQuint',
            // duration: 10000
            // duration: 80
          }

          this._audioEngine.play()


        }
        else {

          this._mainCustomWindow.centerSize = {
            width: 400,
            height: 400,
            ease: 'inOutQuint',
            // duration: 80
          }

        }

        // this._mainCustomWindow.centerSize = {
        //   width: 400,
        //   height: 400,
        //   ease: 'inOutQuint',
        //   // duration: 80
        // }

      });
  }


  /**
   * Executed at startup when this class is created.
   * Used to center the main window for the loading animation before the rest
   * of the experience.
   */
  private async _startup() {

    const pPosition = new PhysicalPosition(
      mainMonitor.size.width / 2 - this._startupSize,
      mainMonitor.size.height / 2 - this._startupSize
    );
    const pSize = new PhysicalSize(
      this._startupSize * 2,
      this._startupSize * 2
    );
    const { x, y } = pPosition;
    const { width, height } = pSize;
    

    await this._mainWebview.setPosition(pPosition)
    await this._mainWebview.setSize(pSize)

    await this._mainWebview.show();
    await this._mainWebview.setFocus();
    // await this._mainWebview.setAlwaysOnTop(false)    



    //Declare the current webview as a CustomWindow in the manager
    //Only add to the manager if it's the "main" webview
    this._mainCustomWindow = this.windowManager.declareCustomWindow({
      webview: this._mainWebview,
      x, y, width, height,
      // movable: !this._isMainInstance
    // }, this._isMainInstance );
    }, true );

    this._threeEngine.attachWindow(this._mainCustomWindow);


    this._initEvents();
    this.timer = createTimer({
      onUpdate: self => this._onUpdate(self),
      frameRate: 60,
    });    
  }


  /**
   * Init Events
   */
  private _initEvents() {
    const addWindowButton = document.querySelector('.addWindow') as HTMLButtonElement;
    const closeWindowsButton = document.querySelector('.closeAll') as HTMLButtonElement;
    const shrink = document.querySelector('.shrink') as HTMLButtonElement;
    const grow = document.querySelector('.grow') as HTMLButtonElement;
    const database = document.querySelector('.database') as HTMLButtonElement;

    console.log(database);

    addWindowButton?.addEventListener('click', () => {
      this.windowManager?.declareCustomWindow({
        id: 'portal',
      }, false)
    })


    closeWindowsButton?.addEventListener('click', () => {
      this.windowManager?.removeAll()
    });
    
    shrink?.addEventListener('click', () => this.windowManager?.windows.forEach(win => {
      setTimeout(() => win.centerSize = [100, 100], 1000)
      setTimeout(() => win.centerSize = [400, 300], 2000)
    }));

    grow?.addEventListener('click', () => this.windowManager?.windows.forEach(win => {
      win.centerSize = {
        width: 1200,
        height: 900,
        ease: 'linear',
        duration: 5000
      }
      this._audioEngine.shiftLowpass(5000);
    }));


    database.addEventListener('click', async () => {
      // const allPictures = await Database.fetchPictures();
      // console.log(allPictures);

      Database.getPictureCount();
      // Database.debug();
    });


    const mousePress = (button: number, asPressed: boolean) => button === 1 && this.windowManager.checkMouseIntersections(asPressed);
    
    listen('mouse_up', e => mousePress(e.payload as number, false));
    listen('mouse_down', e => mousePress(e.payload as number, true));

    listen('mouse_move', e => {
      const [x, y] = e.payload as [number, number];
      // console.log(x / mainMonitor.size.width)
      PictureGaleryApp.panAnimatable
        .x(x / mainMonitor.size.width)
        .y(y / mainMonitor.size.height);
      this.windowManager.onMouseMove({ x, y });
    });
  }


  /**
   * Internal global updater
   * @param _timer 
   */
  private _onUpdate(_timer: Timer) {
    // console.log('hello')

    // console.log(Math.round(_timer.currentTime / 10) % 4)
    if (Math.round(_timer.currentTime / 10) % 4 === 0) deltatimeParagraph.innerText = _timer.deltaTime.toString();

    this.windowManager.windows.forEach(win => win.update());
    this._threeEngine.render();
  }


}
