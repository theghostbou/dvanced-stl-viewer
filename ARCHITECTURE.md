# Advanced STL Viewer - Architecture Documentation

## Overview

The Advanced STL Viewer is a comprehensive web-based application for viewing, analyzing, and manipulating STL 3D models. It features advanced capabilities for 3D printing preparation and model analysis.

## Architecture

### Modular Structure

The application follows a modular architecture:

```
js/
├── core/              # Core Three.js functionality
│   ├── scene.js       # Scene management
│   ├── renderer.js    # Rendering setup
│   ├── camera.js      # Camera controls
│   └── loader.js      # Model loading
├── ui/                # User interface components
│   ├── panels.js      # UI panels
│   ├── colorpicker.js # Color selection UI
│   └── sidebar.js     # Sidebar controls
├── features/          # Advanced features
│   ├── analysis/      # STL analysis tools
│   ├── rendering/     # Advanced rendering
│   ├── export/        # Export functionality
│   ├── comparison/    # Model comparison
│   ├── repair/        # Error analysis & repair
│   ├── slicing/       # Slicing preview
│   ├── report/        # Printability reports
│   ├── simplification/ # Model decimation
│   └── multimodel/    # Multi-model workspace
├── utils/             # Utility functions
│   ├── math.js        # Mathematical utilities
│   └── helpers.js     # Helper functions
└── app.js             # Main application controller
```

### Core Components

#### Scene Management
- `Scene` class handles the Three.js scene setup
- Proper background and lighting configuration
- Fog and other environmental effects

#### Camera System
- Perspective camera with proper aspect ratio
- Responsive camera adjustments
- Multiple view controls

#### Rendering Pipeline
- WebGL renderer with performance optimizations
- Proper pixel ratio handling
- Shadow mapping and post-processing

#### Model Loading
- STL file parsing and validation
- Automatic centering and scaling
- Memory management and cleanup

### Advanced Features

#### STL Analysis Module
- Precise volume calculation using signed tetrahedron volumes
- Material-based weight calculations
- Wall thickness analysis with thin area detection
- Real-time performance metrics

#### Rendering Features
- Physically Based Rendering (PBR) pipeline
- HDR environment simulation
- Ambient Occlusion effects
- Multiple lighting models (directional, hemisphere, ambient)

#### Export System
- 4K resolution screenshot export
- Multi-format model export (OBJ, GLB, PLY, USDZ)
- Transparent PNG support
- Multiple angle automated shots

#### Error Detection & Repair
- Hole detection using edge analysis
- Non-manifold edge identification
- Normal validation and correction
- Basic mesh healing algorithms

#### Slicing Preview
- Virtual layer visualization
- Overhang detection algorithms
- Print time estimation
- Support requirement analysis

### UI Framework

#### Panel System
- Dynamic sidebar generation
- Advanced feature controls
- Real-time parameter adjustments
- Responsive layout management

#### Event Handling
- Comprehensive user interaction handling
- Drag and drop functionality
- Keyboard shortcuts
- Touch and mobile support

## API Reference

### Core API

#### STLAnalysis
- `calculateVolume(geometry)`: Calculate precise volume in mm³
- `calculateWeight(volume_mm3, material)`: Calculate weight based on material
- `analyzeWallThickness(geometry)`: Analyze wall thickness across mesh
- `detectThinAreas(geometry)`: Identify thin areas that may cause printing issues

#### AdvancedRenderer
- `createRealisticMaterial(color)`: Create PBR material
- `setupPBR()`: Initialize physically based rendering
- `setupAdvancedLighting()`: Set up advanced lighting system

#### ScreenshotExport
- `export4KScreenshot(filename, transparent)`: Export high-resolution image
- `exportTransparentScreenshot(filename)`: Export with transparency
- `exportMultiAngleScreenshots(baseFilename)`: Export multiple views

#### FormatExport
- `exportOBJ(geometry, filename)`: Export to OBJ format
- `exportGLB(scene, filename)`: Export to GLB format
- `exportPLY(geometry, filename)`: Export to PLY format
- `exportUSDZ(scene, filename)`: Export to USDZ format

## Build Process

The application is designed to run directly in the browser without a build step:

1. Serve files through a web server
2. All dependencies are loaded via CDN
3. No compilation step required

## Performance Considerations

- Web Workers for heavy computations
- Level of Detail (LOD) systems
- Efficient memory management
- Optimized rendering loops
- Progressive loading for large models

## Future Enhancements

- WebAssembly integration for mesh operations
- Cloud storage integration
- Real-time collaboration
- AR/VR support
- Advanced slicing engine
- Machine learning-based analysis