// js/ui/panels.js
class Panels {
    constructor() {
        this.panels = {
            sidebarLeft: document.querySelector('.sidebar-left'),
            sidebarRight: document.querySelector('.sidebar-right'),
            header: document.querySelector('.header'),
            viewport: document.querySelector('.viewer-container')
        };
        
        this.init();
    }

    init() {
        // Initialize panels if they exist
        if (this.panels.sidebarLeft) {
            this.setupSidebarLeft();
        }
        
        if (this.panels.sidebarRight) {
            this.setupSidebarRight();
        }
    }

    setupSidebarLeft() {
        // Upload and tools panel
        const uploadSection = document.createElement('div');
        uploadSection.className = 'upload-section';
        uploadSection.innerHTML = `
            <input type="file" id="file-input" accept=".stl" hidden>
            <button id="upload-btn" class="btn-primary">Open STL File</button>
            <div class="drag-drop-area" id="drop-zone">
                <span>or drag file here</span>
            </div>
        `;

        this.panels.sidebarLeft.appendChild(uploadSection);
    }

    setupSidebarRight() {
        // Model info panel
        const infoSection = document.createElement('div');
        infoSection.className = 'model-info-section';
        infoSection.innerHTML = `
            <div class="sidebar-section">
                <h3>Model Information</h3>
                <div id="model-info" class="model-info">
                    <p>No model loaded</p>
                </div>
            </div>

            <!-- Advanced Analysis Panel -->
            <div class="advanced-panel">
                <h4>Advanced Analysis</h4>
                <div class="advanced-control-group">
                    <label>Material:</label>
                    <select id="material-select">
                        <option value="PLA">PLA</option>
                        <option value="ABS">ABS</option>
                        <option value="PETG">PETG</option>
                        <option value="NYLON">Nylon</option>
                        <option value="TPU">TPU</option>
                        <option value="RESIN">Resin</option>
                        <option value="STEEL">Steel</option>
                        <option value="ALUMINUM">Aluminum</option>
                    </select>
                </div>
                <button id="analyze-btn" class="feature-btn primary">Analyze Model</button>
                <button id="generate-report-btn" class="feature-btn">Generate Report</button>
            </div>

            <!-- Advanced Export Panel -->
            <div class="advanced-panel">
                <h4>Export Options</h4>
                <button id="export-4k-btn" class="feature-btn">Export 4K Image</button>
                <button id="export-transparent-btn" class="feature-btn">Export Transparent PNG</button>
                <div class="advanced-control-group">
                    <label>Export Format:</label>
                    <select id="export-format">
                        <option value="obj">OBJ</option>
                        <option value="glb">GLB</option>
                        <option value="ply">PLY</option>
                        <option value="usdz">USDZ</option>
                    </select>
                </div>
                <button id="export-format-btn" class="feature-btn">Export Format</button>
            </div>

            <!-- Advanced Tools Panel -->
            <div class="advanced-panel">
                <h4>Advanced Tools</h4>
                <div class="advanced-control-group">
                    <label>Simplification Level:</label>
                    <select id="simplification-level">
                        <option value="50k">50k vertices</option>
                        <option value="10k">10k vertices</option>
                        <option value="1k">1k vertices</option>
                    </select>
                </div>
                <button id="simplify-btn" class="feature-btn">Simplify Model</button>
                <button id="analyze-errors-btn" class="feature-btn">Find Errors</button>
                <button id="auto-repair-btn" class="feature-btn">Auto Repair</button>
            </div>

            <!-- Slicing Preview Panel -->
            <div class="advanced-panel">
                <h4>Slicing Preview</h4>
                <div class="advanced-control-group">
                    <label>Layer Height (mm):</label>
                    <input type="range" id="layer-height" min="0.05" max="0.3" step="0.05" value="0.2">
                    <span id="layer-height-value">0.2 mm</span>
                </div>
                <button id="toggle-slice-preview" class="feature-btn">Toggle Slice Preview</button>
                <button id="estimate-print-time" class="feature-btn">Estimate Print Time</button>
            </div>
        `;

        this.panels.sidebarRight.appendChild(infoSection);

        // Add event listeners for advanced features
        this.setupAdvancedEventListeners();
    }

    setupAdvancedEventListeners() {
        // Material selection
        const materialSelect = document.getElementById('material-select');
        if (materialSelect) {
            materialSelect.addEventListener('change', (e) => {
                if (window.STLViewerApp) {
                    window.STLViewerApp.currentMaterial = e.target.value;
                }
            });
        }

        // Update layer height display
        const layerHeightSlider = document.getElementById('layer-height');
        const layerHeightValue = document.getElementById('layer-height-value');
        if (layerHeightSlider && layerHeightValue) {
            layerHeightSlider.addEventListener('input', (e) => {
                layerHeightValue.textContent = `${e.target.value} mm`;
            });
        }
    }

    updateModelInfo(info) {
        const modelInfoDiv = document.getElementById('model-info');
        if (modelInfoDiv) {
            modelInfoDiv.innerHTML = `
                <p><strong>Triangles:</strong> ${info.triangles.toLocaleString()}</p>
                <p><strong>Vertices:</strong> ${info.vertices.toLocaleString()}</p>
                <p><strong>Volume:</strong> ${info.volume.toFixed(2)} (approx.)</p>
                <p><strong>Surface Area:</strong> ${info.surfaceArea.toFixed(2)} (approx.)</p>
                <p><strong>Dimensions:</strong></p>
                <p>• Width: ${info.dimensions.width.toFixed(2)}</p>
                <p>• Height: ${info.dimensions.height.toFixed(2)}</p>
                <p>• Depth: ${info.dimensions.depth.toFixed(2)}</p>
            `;
        }
    }
}