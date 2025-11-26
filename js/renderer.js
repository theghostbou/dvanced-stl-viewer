// js/renderer.js - Refactored renderer with better error handling
class STLRenderer {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) {
            throw new Error(`Canvas element with id '${canvasId}' not found`);
        }
        
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.model = null;
        this.grid = null;
        this.axes = null;
        this.isLoading = false;
        
        this.init();
    }

    init() {
        try {
            // Scene
            this.scene = new THREE.Scene();
            this.scene.background = new THREE.Color(0x1a1a1a);

            // Camera
            this.camera = new THREE.PerspectiveCamera(
                75, 
                this.canvas.clientWidth / this.canvas.clientHeight, 
                0.1, 
                1000
            );
            this.camera.position.z = 5;

            // Renderer
            this.renderer = new THREE.WebGLRenderer({ 
                canvas: this.canvas,
                antialias: true 
            });
            this.renderer.setSize(this.canvas.clientWidth, this.canvas.clientHeight);
            this.renderer.setPixelRatio(window.devicePixelRatio);

            // Controls
            this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
            this.controls.enableDamping = true;
            this.controls.dampingFactor = 0.05;

            // Lighting
            const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
            this.scene.add(ambientLight);

            const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
            directionalLight.position.set(1, 1, 1);
            this.scene.add(directionalLight);

            // Helpers
            this.addHelpers();

            // Start animation loop
            this.animate();

            // Handle window resize
            window.addEventListener('resize', () => this.onWindowResize());
            
            console.log('STLRenderer initialized successfully');
        } catch (error) {
            console.error('Error initializing STLRenderer:', error);
            throw error;
        }
    }

    addHelpers() {
        // Grid Helper
        this.grid = new THREE.GridHelper(10, 10, 0x444444, 0x222222);
        this.scene.add(this.grid);

        // Axes Helper
        this.axes = new THREE.AxesHelper(2);
        this.scene.add(this.axes);
    }

    async loadSTL(file, onProgress = null) {
        if (this.isLoading) {
            throw new Error('Renderer is already loading a model');
        }
        
        this.setLoading(true);
        
        return new Promise((resolve, reject) => {
            try {
                const loader = new THREE.STLLoader();
                
                const reader = new FileReader();
                reader.onload = (event) => {
                    try {
                        const geometry = loader.parse(event.target.result);
                        
                        // Clear previous model if it exists
                        this.clearModel();
                        
                        // Create material and mesh
                        const material = new THREE.MeshPhongMaterial({ 
                            color: 0xff6b35,
                            specular: 0x111111,
                            shininess: 200,
                            side: THREE.DoubleSide
                        });

                        this.model = new THREE.Mesh(geometry, material);

                        // Calculate model dimensions and center
                        geometry.computeBoundingBox();
                        const bbox = geometry.boundingBox;
                        const size = bbox.getSize(new THREE.Vector3());
                        const center = bbox.getCenter(new THREE.Vector3());
                        const maxDim = Math.max(size.x, size.y, size.z);

                        // Calculate optimal scale
                        const targetScale = maxDim > 0 ? 1.5 / maxDim : 1;
                        this.model.scale.setScalar(targetScale);

                        // 🔥 CRITICAL FIX: Properly center the model
                        this.model.position.set(-center.x * targetScale, -center.y * targetScale, -center.z * targetScale);

                        this.scene.add(this.model);

                        // 🔥 CRITICAL FIX: Smart camera positioning
                        const modelHeight = size.y * targetScale;
                        const optimalDistance = Math.max(maxDim * 1.8, 5);

                        // Position camera to perfectly frame the object
                        this.camera.position.set(optimalDistance, optimalDistance * 0.7, optimalDistance);
                        this.camera.lookAt(0, modelHeight * 0.3, 0);

                        // 🔥 CRITICAL FIX: Set controls target to model center
                        this.controls.target.set(0, modelHeight * 0.3, 0);
                        this.controls.update();
                        this.controls.reset();

                        // Call focus method to properly center camera on model
                        this.focusOnModel();

                        this.setLoading(false);

                        resolve(this.getModelInfo(geometry));
                    } catch (parseError) {
                        console.error('Error parsing STL file:', parseError);
                        this.setLoading(false);
                        reject(new Error('Failed to parse STL file: ' + parseError.message));
                    }
                };

                reader.onerror = (error) => {
                    console.error('Error reading file:', error);
                    this.setLoading(false);
                    reject(new Error('Failed to read file: ' + error.message));
                };
                
                reader.readAsArrayBuffer(file);
            } catch (loaderError) {
                console.error('Error loading STL file:', loaderError);
                this.setLoading(false);
                reject(loaderError);
            }
        });
    }

    clearModel() {
        if (this.model) {
            this.scene.remove(this.model);
            if (this.model.geometry) this.model.geometry.dispose();
            if (this.model.material) {
                if (Array.isArray(this.model.material)) {
                    this.model.material.forEach(mat => mat.dispose());
                } else {
                    this.model.material.dispose();
                }
            }
            this.model = null;
        }
    }

    getModelInfo(geometry) {
        const bbox = geometry.boundingBox;
        const size = new THREE.Vector3();
        bbox.getSize(size);
        
        // Calculate additional properties
        const triCount = geometry.attributes.position.count / 3;
        const vertCount = geometry.attributes.position.count;
        
        // Calculate approximate volume (simplified approach)
        const volume = size.x * size.y * size.z;
        
        // Calculate surface area approx
        const surfaceArea = 2 * (size.x * size.y + size.y * size.z + size.z * size.x);

        return {
            triangles: triCount,
            vertices: vertCount,
            dimensions: {
                width: size.x,
                height: size.y,
                depth: size.z
            },
            boundingBox: bbox,
            volume: volume,
            surfaceArea: surfaceArea,
            format: 'Binary STL' // Could be expanded to detect ASCII vs Binary
        };
    }

    setViewMode(mode) {
        if (!this.model) return;

        try {
            switch(mode) {
                case 'solid':
                    this.model.material.wireframe = false;
                    this.model.material.flatShading = false;
                    this.model.material.needsUpdate = true;
                    break;
                case 'wireframe':
                    this.model.material.wireframe = true;
                    break;
                case 'flat':
                    this.model.material.flatShading = true;
                    this.model.material.needsUpdate = true;
                    break;
                default:
                    throw new Error(`Unknown view mode: ${mode}`);
            }
        } catch (error) {
            console.error('Error setting view mode:', error);
        }
    }

    setModelColor(color) {
        if (this.model) {
            try {
                this.model.material.color.set(color);
            } catch (error) {
                console.error('Error setting model color:', error);
            }
        }
    }

    setBackgroundColor(color) {
        try {
            this.scene.background = new THREE.Color(color);
        } catch (error) {
            console.error('Error setting background color:', error);
        }
    }

    toggleGrid(visible) {
        try {
            this.grid.visible = visible;
        } catch (error) {
            console.error('Error toggling grid:', error);
        }
    }

    toggleAxes(visible) {
        try {
            this.axes.visible = visible;
        } catch (error) {
            console.error('Error toggling axes:', error);
        }
    }

    resetView() {
        try {
            this.controls.reset();
        } catch (error) {
            console.error('Error resetting view:', error);
        }
    }

    setLoading(loading) {
        this.isLoading = loading;
        const loadingOverlay = document.getElementById('loading');
        if (loadingOverlay) {
            loadingOverlay.classList.toggle('active', loading);
        }
    }

    onWindowResize() {
        try {
            this.camera.aspect = this.canvas.clientWidth / this.canvas.clientHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(this.canvas.clientWidth, this.canvas.clientHeight);
        } catch (error) {
            console.error('Error handling window resize:', error);
        }
    }

    animate() {
        try {
            requestAnimationFrame(() => this.animate());
            this.controls.update();
            this.renderer.render(this.scene, this.camera);
        } catch (error) {
            console.error('Error in animation loop:', error);
        }
    }

    focusOnModel() {
        if (!this.model) return;

        // Calculate bounding box in world coordinates
        const bbox = new THREE.Box3().setFromObject(this.model);
        const center = bbox.getCenter(new THREE.Vector3());
        const size = bbox.getSize(new THREE.Vector3());

        const maxDim = Math.max(size.x, size.y, size.z);
        const fov = this.camera.fov * (Math.PI / 180);
        const distance = Math.abs(maxDim / Math.sin(fov / 2));

        // Position camera
        this.camera.position.copy(center);
        this.camera.position.x += distance * 0.8;
        this.camera.position.y += distance * 0.5;
        this.camera.position.z += distance * 0.8;

        // Update controls
        this.controls.target.copy(center);
        this.controls.update();
    }
}