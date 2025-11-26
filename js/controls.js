// js/controls.js - Refactored controls with improved event handling
class UIControls {
    constructor(renderer) {
        this.renderer = renderer;
        
        // Verify renderer is available
        if (!renderer) {
            throw new Error('Renderer is required for UIControls');
        }
        
        this.initEventListeners();
    }

    initEventListeners() {
        // Wait for DOM to be ready before initializing event listeners
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.setupEventListeners();
            });
        } else {
            this.setupEventListeners();
        }
    }

    setupEventListeners() {
        try {
            // File upload elements
            this.fileInput = document.getElementById('file-input');
            this.uploadBtn = document.getElementById('upload-btn');
            this.dropZone = document.getElementById('drop-zone');
            this.loadingOverlay = document.getElementById('loading');

            if (!this.fileInput || !this.uploadBtn) {
                throw new Error('Required UI elements not found');
            }

            // Upload button click
            this.uploadBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.fileInput.click();
            });

            // File input change
            this.fileInput.addEventListener('change', (e) => {
                if (e.target.files && e.target.files[0]) {
                    this.handleFileUpload(e.target.files[0]);
                }
            });

            // Setup drag and drop
            this.setupDragAndDrop();

            // View controls
            this.setupViewControls();

        } catch (error) {
            console.error('Error setting up event listeners:', error);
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
                    alert('Bitte nur STL-Dateien hochladen.');
                }
            }
        });
    }

    setupViewControls() {
        // View mode selector
        const viewModeElement = document.getElementById('view-mode');
        if (viewModeElement) {
            viewModeElement.addEventListener('change', (e) => {
                this.renderer.setViewMode(e.target.value);
            });
        }

        // Model color picker
        const modelColorElement = document.getElementById('model-color');
        if (modelColorElement) {
            modelColorElement.addEventListener('input', (e) => {
                this.renderer.setModelColor(e.target.value);
            });
        }

        // Background color picker
        const bgColorElement = document.getElementById('bg-color');
        if (bgColorElement) {
            bgColorElement.addEventListener('input', (e) => {
                this.renderer.setBackgroundColor(e.target.value);
            });
        }

        // Reset view button
        const resetViewElement = document.getElementById('reset-view');
        if (resetViewElement) {
            resetViewElement.addEventListener('click', () => {
                this.renderer.resetView();
            });
        }

        // Toggle grid button
        const toggleGridElement = document.getElementById('toggle-grid');
        if (toggleGridElement) {
            toggleGridElement.addEventListener('click', (e) => {
                const visible = this.renderer.grid.visible;
                this.renderer.toggleGrid(!visible);
                e.target.textContent = `Gitter ${!visible ? 'an' : 'aus'}`;
            });
        }

        // Toggle axes button
        const toggleAxisElement = document.getElementById('toggle-axis');
        if (toggleAxisElement) {
            toggleAxisElement.addEventListener('click', (e) => {
                const visible = this.renderer.axes.visible;
                this.renderer.toggleAxes(!visible);
                e.target.textContent = `Achsen ${!visible ? 'an' : 'aus'}`;
            });
        }
    }

    async handleFileUpload(file) {
        if (!file) {
            console.error('No file provided for upload');
            return;
        }

        if (!file.name.toLowerCase().endsWith('.stl')) {
            alert('Bitte nur STL-Dateien hochladen.');
            return;
        }

        try {
            const modelInfo = await this.renderer.loadSTL(file);
            this.updateModelInfo(modelInfo);
        } catch (error) {
            console.error('Error loading STL file:', error);
            alert('Fehler beim Laden der STL-Datei: ' + error.message);
        }
    }

    updateModelInfo(info) {
        const modelInfoDiv = document.getElementById('model-info');
        if (!modelInfoDiv) {
            console.error('Model info element not found');
            return;
        }
        
        modelInfoDiv.innerHTML = `
            <p><strong>Dreiecke:</strong> ${info.triangles.toLocaleString()}</p>
            <p><strong>Vertices:</strong> ${info.vertices.toLocaleString()}</p>
            <p><strong>Volumen:</strong> ${info.volume.toFixed(2)} (ca.)</p>
            <p><strong>Oberfläche:</strong> ${info.surfaceArea.toFixed(2)} (ca.)</p>
            <p><strong>Abmessungen:</strong></p>
            <p>• Breite: ${info.dimensions.width.toFixed(2)}</p>
            <p>• Höhe: ${info.dimensions.height.toFixed(2)}</p>
            <p>• Tiefe: ${info.dimensions.depth.toFixed(2)}</p>
        `;
    }
}