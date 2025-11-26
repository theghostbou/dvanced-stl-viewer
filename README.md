# Advanced STL Viewer

A comprehensive web-based STL viewer with advanced features for 3D printing and model analysis.

## Features

### Core Features
- STL file upload via drag & drop or file selection
- 3D rendering with camera controls (rotate, zoom, pan)
- Multiple display modes (solid, wireframe, flat shaded)
- Model color and background color customization
- Grid and axes visibility toggles
- Model information display (triangles, vertices, dimensions)

### Advanced Features
- **High-Precision STL Analysis**
  - Precise volume calculation in mm³ with 0.01 accuracy
  - Weight calculation based on selectable material densities (PLA, ABS, PETG, Nylon, TPU, Resin, Steel, Aluminum)
  - Wall thickness analysis across the entire mesh
  - Automatic detection of thin areas with visualization

- **Advanced Rendering**
  - PBR-HDR environment support
  - Ambient occlusion simulation
  - Soft shadows
  - Realistic material representation

- **4K Screenshot Export**
  - PNG export in high resolution (4K)
  - Transparent PNG export
  - Multiple perspective shots
  - Product photo mode for marketing images

- **STL Model Comparison**
  - Ability to load two STLs simultaneously
  - Difference highlighting between models
  - Heatmap for deviations

- **Error Analysis & Auto-Repair**
  - Detection of holes in the mesh
  - Detection of non-manifold edges
  - Automatic normal correction
  - Basic auto-repair functionality

- **Slicing Preview**
  - Virtual slicing of the model
  - Adjustable layer heights
  - Overhang and critical area marking
  - Print time estimation

- **Automated Printability Report**
  - Automatic best print orientation determination
  - Support requirement analysis
  - Estimated print time calculation
  - Material consumption calculation
  - Cost calculation
  - PDF report generation

- **Model Simplification / Decimation**
  - Reduction to 50k, 10k, and 1k vertex levels
  - Optimized for VR/AR and web optimization

- **Multi-Model Workspace**
  - Multiple models loaded simultaneously
  - Grouping and visibility toggling
  - Per-model material/color definition
  - Individual transformations

- **Export in Various Formats**
  - OBJ export
  - GLB export
  - PLY export
  - USDZ export (AR-ready)

## Technology Stack

- HTML5, CSS3, JavaScript (ES6+)
- Three.js for 3D rendering
- PWA (Progressive Web App) capabilities
- Web Workers for performance optimization

## Project Structure

```
stl-viewer/
├── index.html
├── css/
│   ├── style.css
│   └── components/
├── js/
│   ├── core/
│   │   ├── scene.js
│   │   ├── renderer.js
│   │   ├── camera.js
│   │   └── loader.js
│   ├── ui/
│   │   ├── panels.js
│   │   ├── colorpicker.js
│   │   └── sidebar.js
│   ├── features/
│   │   ├── analysis/
│   │   ├── rendering/
│   │   ├── export/
│   │   ├── comparison/
│   │   ├── repair/
│   │   ├── slicing/
│   │   ├── report/
│   │   ├── simplification/
│   │   └── multimodel/
│   ├── utils/
│   │   ├── math.js
│   │   └── helpers.js
│   └── app.js
├── assets/
│   ├── models/
│   └── icons/
├── README.md
├── LICENSE
└── .gitignore
```

## Installation & Usage

1. Clone the repository
2. Open `index.html` in a modern web browser
3. Or serve using a local HTTP server:
   ```bash
   python3 -m http.server 8000
   ```
4. Navigate to `http://localhost:8000`

## Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.

## License

MIT