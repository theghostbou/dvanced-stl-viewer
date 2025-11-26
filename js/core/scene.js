// js/core/scene.js
class Scene {
    constructor() {
        this.scene = new THREE.Scene();
        this.setupScene();
    }

    setupScene() {
        this.scene.background = new THREE.Color(0x1a1a1a);
        this.scene.fog = new THREE.Fog(0x1a1a1a, 20, 100);
    }

    getScene() {
        return this.scene;
    }

    setBackground(color) {
        this.scene.background = new THREE.Color(color);
    }
}

// js/core/camera.js
class Camera {
    constructor(container) {
        this.camera = null;
        this.container = container;
        this.init();
    }

    init() {
        this.camera = new THREE.PerspectiveCamera(
            75,
            this.container.clientWidth / this.container.clientHeight,
            0.1,
            1000
        );
        this.camera.position.z = 5;
    }

    resize() {
        this.camera.aspect = this.container.clientWidth / this.container.clientHeight;
        this.camera.updateProjectionMatrix();
    }

    getCamera() {
        return this.camera;
    }

    setPosition(x, y, z) {
        this.camera.position.set(x, y, z);
    }

    lookAt(target) {
        this.camera.lookAt(target);
    }
}

// js/core/renderer.js
class Renderer {
    constructor(container) {
        this.container = container;
        this.renderer = null;
        this.init();
    }

    init() {
        this.renderer = new THREE.WebGLRenderer({
            canvas: this.container,
            antialias: true,
            powerPreference: "high-performance"
        });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    render(scene, camera) {
        this.renderer.render(scene, camera);
    }

    setSize(width, height) {
        this.renderer.setSize(width, height);
    }

    setPixelRatio(ratio) {
        this.renderer.setPixelRatio(ratio);
    }

    getRenderer() {
        return this.renderer;
    }
}

// js/core/loader.js
class Loader {
    constructor() {
        this.stlLoader = new THREE.STLLoader();
    }

    load(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    const geometry = this.stlLoader.parse(event.target.result);
                    resolve(geometry);
                } catch (error) {
                    reject(error);
                }
            };
            reader.onerror = (error) => reject(error);
            reader.readAsArrayBuffer(file);
        });
    }
}