// js/app.js
class STLViewerApp {
    constructor() {
        this.canvas = document.getElementById('render-canvas');
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.model = null;
        this.grid = null;
        this.axes = null;
        this.loader = null;
        this.uiPanels = null;
        this.colorPicker = null;
        this.sidebar = null;

        // Initialize advanced features
        this.stlAnalysis = null;
        this.advancedRenderer = null;
        this.screenshotExport = null;
        this.modelComparison = null;
        this.errorAnalysis = null;
        this.slicePreview = null;
        this.printabilityReport = null;
        this.meshDecimation = null;
        this.multiModelWorkspace = null;
        this.formatExport = null;

        this.init();
    }

    async init() {
        try {
            // Wait for all dependencies to be loaded
            await this.waitForDependencies();

            // Initialize core components
            this.scene = new Scene();
            this.camera = new Camera(this.canvas);
            this.renderer = new Renderer(this.canvas);
            this.loader = new Loader();

            // Setup lighting and helpers
            Helpers.addLighting(this.scene.getScene());
            this.grid = Helpers.addGrid(this.scene.getScene());
            this.axes = Helpers.addAxes(this.scene.getScene());

            // Initialize OrbitControls after camera is ready
            this.controls = new THREE.OrbitControls(this.camera.getCamera(), this.renderer.getRenderer().domElement);
            this.controls.enableDamping = true;
            this.controls.dampingFactor = 0.05;

            // Initialize UI components
            this.uiPanels = new Panels();
            this.colorPicker = new ColorPicker(this); // Pass this reference to handle color changes
            this.sidebar = new Sidebar(this, this.controls);

            // Initialize advanced features
            this.initializeAdvancedFeatures();

            // Setup event listeners
            this.setupEventListeners();

            // Start animation loop
            this.animate();

            // Handle window resize
            window.addEventListener('resize', () => this.onWindowResize());

            console.log('STL Viewer App initialized successfully with advanced features');

        } catch (error) {
            console.error('Failed to initialize STL Viewer App:', error);
            alert('Error initializing application: ' + error.message);
        }
    }

    // Wait for all dependencies to be loaded
    waitForDependencies() {
        return new Promise((resolve, reject) => {
            const checkDependencies = () => {
                if (window.THREE &&
                    window.THREE.STLLoader &&
                    window.THREE.OrbitControls &&
                    // Check for exporters used in advanced features
                    (typeof THREE.OBJExporter !== 'undefined' ||
                     typeof THREE.GLTFExporter !== 'undefined' ||
                     typeof THREE.PLYExporter !== 'undefined')) {
                    resolve();
                } else {
                    console.log('Waiting for Three.js dependencies...');
                    setTimeout(checkDependencies, 100);
                }
            };

            // Set timeout to avoid infinite waiting
            setTimeout(() => reject(new Error('Three.js dependencies failed to load')), 15000);
            checkDependencies();
        });
    }

    initializeAdvancedFeatures() {
        // Initialize all advanced features
        this.stlAnalysis = new STLAnalysis();
        this.advancedRenderer = new AdvancedRenderer(this.renderer, this.scene, this.camera.getCamera());
        this.screenshotExport = new ScreenshotExport(this.renderer.getRenderer(), this.scene.getScene(), this.camera.getCamera());
        this.modelComparison = new ModelComparison(this.scene.getScene());
        this.errorAnalysis = new ErrorAnalysis();
        this.printabilityReport = new PrintabilityReport(this.model);
        this.meshDecimation = new MeshDecimation();
        this.multiModelWorkspace = new MultiModelWorkspace(this.scene.getScene());
        this.formatExport = new FormatExport();

        // Slice preview needs to be initialized after model is available
        this.slicePreview = null;
    }

    // Initialize slice preview when model is loaded
    initializeSlicePreview() {
        if (this.model) {
            this.slicePreview = new SlicePreview(this.scene.getScene(), this.model);
        }
    }

    setupEventListeners() {
        // Use a timeout to ensure DOM elements are created before attaching event listeners
        setTimeout(() => {
            // File upload elements
            const fileInput = document.getElementById('file-input');
            const uploadBtn = document.getElementById('upload-btn');
            const dropZone = document.getElementById('drop-zone');

            if (fileInput && uploadBtn) {
                // Upload button click
                uploadBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    fileInput.click();
                });

                // File input change
                fileInput.addEventListener('change', (e) => {
                    if (e.target.files && e.target.files[0]) {
                        this.handleFileUpload(e.target.files[0]);
                    }
                });
            }

            // Setup drag and drop across entire page
            this.setupDragAndDrop();

            // Advanced features event listeners (with timeout to ensure elements exist)
            setTimeout(() => {
                this.setupAdvancedEventListeners();
            }, 500);
        }, 500);
    }

    setupAdvancedEventListeners() {
        // Analysis button
        const analyzeBtn = document.getElementById('analyze-btn');
        if (analyzeBtn) {
            analyzeBtn.addEventListener('click', () => {
                this.handleAnalysis();
            });
        }

        // Generate report button
        const generateReportBtn = document.getElementById('generate-report-btn');
        if (generateReportBtn) {
            generateReportBtn.addEventListener('click', () => {
                this.handleGenerateReport();
            });
        }

        // Export 4K button
        const export4KBtn = document.getElementById('export-4k-btn');
        if (export4KBtn) {
            export4KBtn.addEventListener('click', () => {
                this.handleExport4K();
            });
        }

        // Export transparent button
        const exportTransparentBtn = document.getElementById('export-transparent-btn');
        if (exportTransparentBtn) {
            exportTransparentBtn.addEventListener('click', () => {
                this.handleExportTransparent();
            });
        }

        // Export format button
        const exportFormatBtn = document.getElementById('export-format-btn');
        if (exportFormatBtn) {
            exportFormatBtn.addEventListener('click', () => {
                this.handleExportFormat();
            });
        }

        // Simplify button
        const simplifyBtn = document.getElementById('simplify-btn');
        if (simplifyBtn) {
            simplifyBtn.addEventListener('click', () => {
                this.handleSimplify();
            });
        }

        // Analyze errors button
        const analyzeErrorsBtn = document.getElementById('analyze-errors-btn');
        if (analyzeErrorsBtn) {
            analyzeErrorsBtn.addEventListener('click', () => {
                this.handleAnalyzeErrors();
            });
        }

        // Auto repair button
        const autoRepairBtn = document.getElementById('auto-repair-btn');
        if (autoRepairBtn) {
            autoRepairBtn.addEventListener('click', () => {
                this.handleAutoRepair();
            });
        }

        // Toggle slice preview button
        const toggleSlicePreviewBtn = document.getElementById('toggle-slice-preview');
        if (toggleSlicePreviewBtn) {
            toggleSlicePreviewBtn.addEventListener('click', () => {
                this.handleToggleSlicePreview();
            });
        }

        // Estimate print time button
        const estimatePrintTimeBtn = document.getElementById('estimate-print-time');
        if (estimatePrintTimeBtn) {
            estimatePrintTimeBtn.addEventListener('click', () => {
                this.handleEstimatePrintTime();
            });
        }
    }

    // Advanced feature handlers
    handleAnalysis() {
        if (!this.model || !this.model.geometry) {
            alert('Please load a model first');
            return;
        }

        const material = document.getElementById('material-select')?.value || 'PLA';
        const analysis = this.stlAnalysis.getAnalysisReport(this.model.geometry, material);

        // Update UI with analysis results
        const modelInfoDiv = document.getElementById('model-info');
        if (modelInfoDiv) {
            modelInfoDiv.innerHTML = `
                <p><strong>Triangles:</strong> ${analysis.triangles?.toLocaleString() || 'N/A'}</p>
                <p><strong>Vertices:</strong> ${analysis.vertices?.toLocaleString() || 'N/A'}</p>
                <p><strong>Volume:</strong> ${analysis.volume_mm3?.toFixed(2) || 'N/A'} mm³</p>
                <p><strong>Weight:</strong> ${analysis.weight_g?.toFixed(2) || 'N/A'} g (${material})</p>
                <p><strong>Wall Thickness:</strong> Min: ${analysis.wallThickness.minThickness} mm, Max: ${analysis.wallThickness.maxThickness} mm</p>
                <p><strong>Thin Areas:</strong> ${analysis.thinAreas.count} detected</p>
            `;
        }
    }

    handleGenerateReport() {
        if (!this.model) {
            alert('Please load a model first');
            return;
        }

        const material = document.getElementById('material-select')?.value || 'PLA';
        this.printabilityReport = new PrintabilityReport(this.model, material);
        const report = this.printabilityReport.generateReport();

        if (report) {
            this.printabilityReport.exportPDF(report, 'printability_report.pdf');
            console.log('Printability report generated:', report);
        }
    }

    handleExport4K() {
        if (!this.model) {
            alert('Please load a model first');
            return;
        }

        this.screenshotExport.export4KScreenshot('model_4k.png', false);
    }

    handleExportTransparent() {
        if (!this.model) {
            alert('Please load a model first');
            return;
        }

        this.screenshotExport.exportTransparentScreenshot('model_transparent.png');
    }

    async handleExportFormat() {
        if (!this.model || !this.model.geometry) {
            alert('Please load a model first');
            return;
        }

        const format = document.getElementById('export-format')?.value || 'obj';
        const geometry = this.model.geometry;

        try {
            switch(format) {
                case 'obj':
                    this.formatExport.exportOBJ(geometry, 'model.obj');
                    break;
                case 'glb':
                    const scene = new THREE.Scene();
                    scene.add(this.model.clone());
                    await this.formatExport.exportGLB(scene, 'model.glb');
                    break;
                case 'ply':
                    this.formatExport.exportPLY(geometry, 'model.ply');
                    break;
                case 'usdz':
                    const sceneUSDZ = new THREE.Scene();
                    sceneUSDZ.add(this.model.clone());
                    this.formatExport.exportUSDZ(sceneUSDZ, 'model.usdz');
                    break;
                default:
                    alert('Unsupported format');
            }
        } catch (error) {
            console.error(`Error exporting ${format}:`, error);
            alert(`Error exporting ${format} format`);
        }
    }

    handleSimplify() {
        if (!this.model || !this.model.geometry) {
            alert('Please load a model first');
            return;
        }

        const level = document.getElementById('simplification-level')?.value || '10k';
        const result = this.meshDecimation.simplifyToLevel(this.model.geometry, level);

        if (result.success) {
            // Replace the model with the simplified version
            this.scene.getScene().remove(this.model);
            this.model.geometry.dispose();
            this.model.material.dispose();

            const newMaterial = new THREE.MeshPhongMaterial({
                color: 0xff6b35,
                side: THREE.DoubleSide
            });

            this.model = new THREE.Mesh(result.geometry, newMaterial);
            this.scene.getScene().add(this.model);

            console.log(`Model simplified: ${result.originalVertexCount} → ${result.newVertexCount} vertices`);
        }
    }

    handleAnalyzeErrors() {
        if (!this.model || !this.model.geometry) {
            alert('Please load a model first');
            return;
        }

        const analysis = this.errorAnalysis.analyzeModel(this.model.geometry);
        console.log('Error analysis completed:', analysis);

        alert(`Error Analysis:\nTotal Errors: ${analysis.totalErrors}\nSeverity: ${analysis.severity}\n\nCheck console for details.`);
    }

    handleAutoRepair() {
        if (!this.model || !this.model.geometry) {
            alert('Please load a model first');
            return;
        }

        const result = this.errorAnalysis.autoRepair(this.model.geometry);
        if (result.report.operations.length > 0) {
            console.log('Auto-repair completed:', result.report);

            // Replace the model with the repaired version
            this.scene.getScene().remove(this.model);
            this.model.geometry.dispose();
            this.model.material.dispose();

            const newMaterial = new THREE.MeshPhongMaterial({
                color: 0xff6b35,
                side: THREE.DoubleSide
            });

            this.model = new THREE.Mesh(result.geometry, newMaterial);
            this.scene.getScene().add(this.model);

            alert('Auto-repair completed! Check console for details.');
        } else {
            alert('No repairs performed. Model appears to be valid.');
        }
    }

    handleToggleSlicePreview() {
        if (!this.model) {
            alert('Please load a model first');
            return;
        }

        if (!this.slicePreview) {
            this.initializeSlicePreview();
        }

        if (this.slicePreview) {
            // Get the layer height from the slider
            const layerHeight = parseFloat(document.getElementById('layer-height')?.value || 0.2);
            this.slicePreview.setParameters({ layerHeight });

            // Toggle the visualization
            const isVisible = this.slicePreview.layerVisualizations.length > 0;
            this.slicePreview.toggleVisualization(!isVisible);

            console.log(`Slice preview ${!isVisible ? 'enabled' : 'disabled'}`);
        }
    }

    handleEstimatePrintTime() {
        if (!this.model) {
            alert('Please load a model first');
            return;
        }

        if (!this.slicePreview) {
            this.initializeSlicePreview();
        }

        if (this.slicePreview) {
            const printTime = this.slicePreview.calculateEstimatedPrintTime();
            alert(`Estimated Print Time:\n${printTime.totalHours} hours (${printTime.totalMinutes} minutes)`);
            console.log('Print time estimation:', printTime);
        }
    }

    setupDragAndDrop() {
        // Define helper functions in the proper scope
        const preventDefaults = (e) => {
            e.preventDefault();
            e.stopPropagation();
        };

        const highlightArea = (e) => {
            document.body.style.outline = '3px dashed #ff6b35';
        };

        const unhighlightArea = (e) => {
            document.body.style.outline = '';
        };

        // Global drag and drop - make it work on the entire page
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            document.addEventListener(eventName, preventDefaults, false);
            document.body.addEventListener(eventName, preventDefaults, false);
        });

        // Add visual feedback when dragging over the whole page
        ['dragenter', 'dragover'].forEach(eventName => {
            document.addEventListener(eventName, highlightArea, false);
        });

        ['dragleave', 'drop'].forEach(eventName => {
            document.addEventListener(eventName, unhighlightArea, false);
        });

        // Handle actual drop
        document.addEventListener('drop', (e) => {
            document.body.style.outline = '';

            const files = e.dataTransfer.files;
            if (files.length) {
                const file = files[0];
                if (file.name.toLowerCase().endsWith('.stl')) {
                    this.handleFileUpload(file);
                } else {
                    alert('Please upload STL files only.');
                }
            }
        });
    }

    async handleFileUpload(file) {
        if (!file) {
            console.error('No file provided for upload');
            return;
        }

        if (!file.name.toLowerCase().endsWith('.stl')) {
            alert('Please upload STL files only.');
            return;
        }

        try {
            // Show loading indicator
            const loadingOverlay = document.getElementById('loading');
            if (loadingOverlay) {
                loadingOverlay.classList.add('active');
            }

            // Load STL geometry
            const geometry = await this.loader.load(file);

            // Process the loaded model
            this.processLoadedModel(geometry);

            // Update model information
            const modelInfo = Helpers.calculateModelMetrics(geometry);
            this.uiPanels.updateModelInfo(modelInfo);

            // Hide loading indicator
            if (loadingOverlay) {
                loadingOverlay.classList.remove('active');
            }

        } catch (error) {
            console.error('Error loading STL file:', error);
            const loadingOverlay = document.getElementById('loading');
            if (loadingOverlay) {
                loadingOverlay.classList.remove('active');
            }
            alert('Error loading STL file: ' + error.message);
        }
    }

    processLoadedModel(geometry) {
        // Clear previous model if it exists
        this.clearModel();

        // Center model at origin
        const center = Helpers.centerModelAtOrigin(geometry);

        // Calculate the appropriate scale factor to make the model visible but not too large
        const size = geometry.boundingBox.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z);
        const targetScale = maxDim > 0 ? 1.5 / maxDim : 1;

        // Create model
        this.model = Helpers.createModel(geometry, 0xff6b35);
        this.model.scale.setScalar(targetScale);

        // Position model properly
        this.model.position.set(-center.x * targetScale, -center.y * targetScale, -center.z * targetScale);

        // Add to scene
        this.scene.getScene().add(this.model);

        // Focus on the model
        this.focusOnModel();

        // Initialize advanced features that depend on the model
        this.initializeSlicePreview();
        this.printabilityReport = new PrintabilityReport(this.model);
    }

    clearModel() {
        if (this.model) {
            this.scene.getScene().remove(this.model);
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

    focusOnModel() {
        if (!this.model) return;
        
        // Calculate bounding box in world coordinates
        const bbox = new THREE.Box3().setFromObject(this.model);
        const center = bbox.getCenter(new THREE.Vector3());
        const size = bbox.getSize(new THREE.Vector3());
        
        const maxDim = Math.max(size.x, size.y, size.z);
        const fov = this.camera.getCamera().fov * (Math.PI / 180);
        const distance = Math.abs(maxDim / Math.sin(fov / 2)) * 1.5; // Factor to ensure full view
        
        // Position camera
        this.camera.getCamera().position.copy(center);
        this.camera.getCamera().position.x += distance * 0.8;
        this.camera.getCamera().position.y += distance * 0.7;
        this.camera.getCamera().position.z += distance * 0.8;
        
        this.camera.getCamera().lookAt(center);
        
        // Update controls
        this.controls.target.copy(center);
        this.controls.update();
        this.controls.reset();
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
            this.scene.setBackground(color);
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
            // Reset camera position
            const distance = 5; // Default distance
            this.camera.getCamera().position.set(distance, distance * 0.7, distance);
            this.camera.getCamera().lookAt(0, 0, 0);
            
            // Reset controls
            this.controls.target.set(0, 0, 0);
            this.controls.update();
            this.controls.reset();
        } catch (error) {
            console.error('Error resetting view:', error);
        }
    }

    onWindowResize() {
        try {
            this.camera.resize();
            this.renderer.setSize(
                this.canvas.clientWidth, 
                this.canvas.clientHeight
            );
        } catch (error) {
            console.error('Error handling window resize:', error);
        }
    }

    animate() {
        try {
            requestAnimationFrame(() => this.animate());
            this.controls.update();
            this.renderer.render(this.scene.getScene(), this.camera.getCamera());
        } catch (error) {
            console.error('Error in animation loop:', error);
        }
    }
}

// Initialize app when page is fully loaded
document.addEventListener('DOMContentLoaded', () => {
    // Wait for all dependencies to be loaded
    const checkDependencies = () => {
        if (window.THREE && window.THREE.STLLoader && window.THREE.OrbitControls) {
            new STLViewerApp();
        } else {
            setTimeout(checkDependencies, 100);
        }
    };
    
    checkDependencies();
});