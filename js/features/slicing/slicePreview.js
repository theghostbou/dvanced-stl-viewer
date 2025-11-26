// js/features/slicing/slicePreview.js
class SlicePreview {
    constructor(scene, model) {
        this.scene = scene;
        this.model = model;
        this.slicePlanes = [];
        this.layerVisualizations = [];
        this.supportsVisualization = [];
        this.settings = {
            layerHeight: 0.2,  // mm
            initialLayerHeight: 0.2,  // mm for first layer
            wallThickness: 0.8,  // mm
            infillDensity: 0.2,  // 0-1
            supportAngle: 45,  // degrees
            printSpeed: 50  // mm/s (for estimation)
        };
    }

    // Set slicing parameters
    setParameters(params) {
        this.settings = { ...this.settings, ...params };
    }

    // Generate slice visualization
    generateSliceVisualization() {
        // Clear existing visualizations
        this.clearVisualizations();
        
        if (!this.model) {
            console.error('No model loaded for slicing');
            return;
        }

        // Calculate model dimensions
        const box = new THREE.Box3().setFromObject(this.model);
        const size = new THREE.Vector3();
        box.getSize(size);
        
        // Determine number of layers based on model height and layer height
        const numLayers = Math.ceil(size.z / this.settings.layerHeight);
        const colorSteps = this.generateLayerColors(numLayers);
        
        // Create visualization for each layer
        for (let i = 0; i < numLayers; i++) {
            const height = i * this.settings.layerHeight;
            
            // Only visualize some layers to avoid performance issues
            if (i % 10 === 0 || i === numLayers - 1) {
                const layerMesh = this.createLayerVisualization(height, colorSteps[i % colorSteps.length]);
                if (layerMesh) {
                    this.layerVisualizations.push(layerMesh);
                    this.scene.add(layerMesh);
                }
            }
        }
        
        // Highlight potential overhangs
        this.highlightOverhangs();
        
        return {
            layers: numLayers,
            layerHeight: this.settings.layerHeight,
            totalHeight: size.z,
            visualized: this.layerVisualizations.length
        };
    }

    // Create a visualization for a specific layer height
    createLayerVisualization(height, color) {
        // This is a simplified implementation
        // A full implementation would require actual slicing algorithms
        
        // Create a cross-section at the given height
        // For now, create a simple plane to represent the layer
        const planeGeometry = new THREE.PlaneGeometry(10, 10);
        const planeMaterial = new THREE.MeshBasicMaterial({
            color: color,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.3
        });
        
        const plane = new THREE.Mesh(planeGeometry, planeMaterial);
        plane.rotation.x = -Math.PI / 2;
        plane.position.y = height;
        
        return plane;
    }

    // Generate colors for different layers
    generateLayerColors(numLayers) {
        const colors = [];
        for (let i = 0; i < numLayers; i++) {
            // Create a color that changes gradually from bottom to top
            const hue = (i / numLayers) * 0.3; // 0.3 is green-ish on the hue scale
            colors.push(new THREE.Color(`hsl(${hue * 360}, 80%, 50%)`));
        }
        return colors;
    }

    // Highlight overhangs that might need support
    highlightOverhangs() {
        if (!this.model) return;
        
        // Calculate bounding box to determine model orientation
        const box = new THREE.Box3().setFromObject(this.model);
        const size = new THREE.Vector3();
        box.getSize(size);
        
        // For this simplified implementation, we'll visualize overhangs as
        // red areas where the angle to vertical is greater than our support angle
        // In a full implementation, we'd use raycasting or geometry analysis
        
        // Create a simple visualization of potential support areas
        const geometry = this.model.geometry;
        const positionAttribute = geometry.attributes.position;
        
        // Sample points on the model to identify overhangs
        const overhangPoints = [];
        const numSamples = Math.min(1000, positionAttribute.count); // Limit for performance
        
        for (let i = 0; i < numSamples; i += 30) { // Sample every 30th vertex
            // Calculate face normal to determine angle to vertical
            const v1 = new THREE.Vector3(
                positionAttribute.array[i * 3],
                positionAttribute.array[i * 3 + 1],
                positionAttribute.array[i * 3 + 2]
            );
            
            // For a full implementation, we'd calculate actual face normals
            // For this demo, we'll just mark potential overhangs near the top
            if (v1.y > box.max.y * 0.8) {
                overhangPoints.push(v1);
            }
        }
        
        // Visualize overhangs as red points
        const overhangGeometry = new THREE.BufferGeometry();
        const points = new THREE.Float32BufferAttribute(overhangPoints.flatMap(p => [p.x, p.y, p.z]), 3);
        overhangGeometry.setAttribute('position', points);
        
        const overhangMaterial = new THREE.PointsMaterial({
            color: 0xff0000,
            size: 0.1,
            transparent: true,
            opacity: 0.8
        });
        
        const overhangVisualization = new THREE.Points(overhangGeometry, overhangMaterial);
        this.supportsVisualization.push(overhangVisualization);
        this.scene.add(overhangVisualization);
        
        return overhangPoints.length;
    }

    // Calculate estimated print time
    calculateEstimatedPrintTime() {
        if (!this.model) return 0;
        
        // Calculate model dimensions
        const box = new THREE.Box3().setFromObject(this.model);
        const size = new THREE.Vector3();
        box.getSize(size);
        
        // Very simplified estimation
        // In a real implementation, we'd calculate actual path lengths
        const numLayers = Math.ceil(size.z / this.settings.layerHeight);
        
        // Estimate based on model area and print speed
        const baseArea = size.x * size.y;
        const printTime = (numLayers * baseArea) / this.settings.printSpeed * 0.1; // Simplified
        
        return {
            totalMinutes: Math.round(printTime),
            totalHours: parseFloat((printTime / 60).toFixed(2)),
            layerCount: numLayers,
            layerHeight: this.settings.layerHeight
        };
    }

    // Clear all slice visualizations
    clearVisualizations() {
        // Remove layer visualizations
        this.layerVisualizations.forEach(mesh => {
            this.scene.remove(mesh);
            if (mesh.geometry) mesh.geometry.dispose();
            if (mesh.material) {
                if (Array.isArray(mesh.material)) {
                    mesh.material.forEach(m => m.dispose());
                } else {
                    mesh.material.dispose();
                }
            }
        });
        this.layerVisualizations = [];
        
        // Remove supports visualization
        this.supportsVisualization.forEach(mesh => {
            this.scene.remove(mesh);
            if (mesh.geometry) mesh.geometry.dispose();
            if (mesh.material) {
                if (Array.isArray(mesh.material)) {
                    mesh.material.forEach(m => m.dispose());
                } else {
                    mesh.material.dispose();
                }
            }
        });
        this.supportsVisualization = [];
    }

    // Enable/disable slice visualization
    toggleVisualization(show = true) {
        if (show) {
            this.generateSliceVisualization();
        } else {
            this.clearVisualizations();
        }
    }
}