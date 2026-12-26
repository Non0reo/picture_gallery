// import * as THREE from 'three/webgpu';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader, OrbitControls } from 'three/examples/jsm/Addons.js';
import { CustomWindow } from '../windows';
import mainMonitor from '../utils/monitor';
import { PictureGaleryApp } from '../main';

export default class ThreeEngine {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  debugOrbit?: OrbitControls;

  private _dracoLoader = new DRACOLoader();
  private _gltfLoader = new GLTFLoader()
  private _attachedWindow?: CustomWindow;
  private _isAttachedToMainInstance;

  private get canvas() { return this.renderer.domElement; }

  constructor(representsMainInstance: boolean = false) {
    this._isAttachedToMainInstance = representsMainInstance;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera( 75, mainMonitor.size.width / mainMonitor.size.height, 0.1, 1000 );
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });

    this.renderer.setScissorTest(true);
    // this.renderer.setViewport(0, 0, mainMonitor.size.width, mainMonitor.size.height);
    // this.renderer.setScissor(0, 0, mainMonitor.size.width, mainMonitor.size.height)
    // this.renderer.setScissor(0, 0, mainMonitor.size.width / 2, mainMonitor.size.height / 2)

    // this.scene.background = new THREE.Color('red');
    this.scene.background = new THREE.Color('blue');

    this.renderer.shadowMap.enabled = true;
    this.renderer.setPixelRatio(Math.min(mainMonitor.scaleFactor, 2));
    // this.renderer.setSize( window.innerWidth, window.innerHeight );
    // this.renderer.setSize( mainMonitor.size.width, mainMonitor.size.height );
    const { width, height } = mainMonitor.size.toLogical(mainMonitor.scaleFactor);
    this.renderer.setSize( width, height );

    document.body.appendChild(this.canvas);


    // this.canvas.style.width = mainMonitor.size.width + 'px';
    // this.canvas.style.height = mainMonitor.size.height + 'px';



    this.camera.position.x = 25;
    this.camera.position.y = 2;
    this.camera.position.z = 10;


    this._dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.9/');
    this._gltfLoader.setDRACOLoader(this._dracoLoader);

    // this.debugOrbit = new OrbitControls(this.camera, this.renderer.domElement);
    this.debugScene();
    this._setupLight();

    // this.renderer.setAnimationLoop(() => this.render())

    
  }

  attachWindow(customWindow: CustomWindow, isMainInstance: boolean = false) {
    this._attachedWindow = customWindow;
    this._isAttachedToMainInstance = isMainInstance;
  }

  debugScene() {
    if (this._isAttachedToMainInstance) this._natureScene();
    else this._digitalScene();
  }

  render() {

    if (this._attachedWindow) {

      let { x, y } = this._attachedWindow.position.toLogical(mainMonitor.scaleFactor);
      const { width, height } = this._attachedWindow.size;

      x += 6; //Offset by 6 on x axis

      this.canvas.style.left = -x + 'px'
      this.canvas.style.top = -y + 'px';

      this.renderer.setScissor(x, mainMonitor.size.toLogical(mainMonitor.scaleFactor).height - height - y, width, height);
      
    }

    
    const mouse = PictureGaleryApp.panAnimatable as { [key: string]: () => number };
    const pan = new THREE.Vector3(
      mouse.y(),
      mouse.x()
    )
    .subScalar(0.5)
    .multiplyScalar(0.1);


    this;this.camera.rotation.set(0, 0, 0);

    this.camera.rotateOnWorldAxis(new THREE.Vector3(1, 0, 0), pan.x);
    this.camera.rotateOnWorldAxis(new THREE.Vector3(0, 1, 0), pan.y);

    this.renderer.render(this.scene, this.camera);
    if (this.debugOrbit) this.debugOrbit.update()
  }


  private _setupLight() {
    const ambiantLight = new THREE.AmbientLight('white', 1);
    this.scene.add(ambiantLight);
  }
  
  private _digitalScene() {
    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.5),
      new THREE.MeshBasicMaterial({ wireframe: true, color: 'pink' })
    );
    this.scene.add(sphere);

    this._gltfLoader.load( 'models/scene/nature.glb',
      gltf => {

        gltf.scene.rotation.y = Math.PI / 2;
        this.scene.add( gltf.scene );

      },
      undefined,
      error => {
        console.error(error)
      }
    );
  }

  private _natureScene() {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(),
      new THREE.MeshBasicMaterial({ wireframe: true, color: 'yellow' })
    );
    this.scene.add(box);

    this._gltfLoader.load( 'models/scene/nature.gltf',
      gltf => {

        console.warn(gltf);

        const tvs = gltf.scene.children.filter(object => object.name.includes('TV'))
        console.log(tvs)

        // gltf.scene.rotation.y = Math.PI / 2;
        this.scene.add( gltf.scene );

      },
      (event) => console.log(event.loaded / event.total),
      error => {
        console.error(error)
      }
    );
  }

}