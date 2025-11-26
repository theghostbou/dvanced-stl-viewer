// js/features/comparison/modelComparison.js
class ModelComparison {
    constructor(scene) {
        this.scene = scene;
        this.models = {
            model1: null,
            model2: null
        };
        this.differenceMesh = null;
    }

    // Load two models for comparison
    loadModels(model1Geometry, model2Geometry) {
        // Clear previous models
        this.clearModels();
        
        // Create first model
        const material1 = new THREE.MeshPhongMaterial({ 
            color: 0x4a90e2,  // Blue
            transparent: true,
            opacity: 0.7,
            side: THREE.DoubleSide
        });
        
        this.models.model1 = new THREE.Mesh(model1Geometry, material1);
        this.models.model1.name = 'model1';
        
        // Create second model
        const material2 = new THREE.MeshPhongMaterial({ 
            color: 0xe74c3c,  // Red
            transparent: true,
            opacity: 0.7,
            side: THREE.DoubleSide
        });
        
        this.models.model2 = new THREE.Mesh(model2Geometry, material2);
        this.models.model2.name = 'model2';
        
        // Position models side by side
        this.models.model1.position.x = -2;
        this.models.model2.position.x = 2;
        
        // Add to scene
        this.scene.add(this.models.model1);
        this.scene.add(this.models.model2);
    }

    // Clear existing models
    clearModels() {
        if (this.models.model1) {
            this.scene.remove(this.models.model1);
            this.models.model1 = null;
        }
        
        if (this.models.model2) {
            this.scene.remove(this.models.model2);
            this.models.model2 = null;
        }
        
        if (this.differenceMesh) {
            this.scene.remove(this.differenceMesh);
            this.differenceMesh.geometry.dispose();
            this.differenceMesh.material.dispose();
            this.differenceMesh = null;
        }
    }

    // Highlight differences between models
    highlightDifferences() {
        if (!this.models.model1 || !this.models.model2) {
            console.error('Both models must be loaded to highlight differences');
            return;
        }

        // For now, we'll just make the models more transparent to see overlaps
        // A full implementation would require computational geometry algorithms
        if (this.models.model1.material) this.models.model1.material.opacity = 0.5;
        if (this.models.model2.material) this.models.model2.material.opacity = 0.5;
        
        return {
            model1: this.getModelInfo(this.models.model1.geometry),
            model2: this.getModelInfo(this.models.model2.geometry),
            differences: this.calculateDifferences()
        };
    }

    // Calculate basic differences between models
    calculateDifferences() {
        if (!this.models.model1 || !this.models.model2) return null;
        
        const info1 = this.getModelInfo(this.models.model1.geometry);
        const info2 = this.getModelInfo(this.models.model2.geometry);
        
        return {
            volumeDifference: Math.abs(info1.volume - info2.volume),
            triangleCountDifference: Math.abs(info1.triangles - info2.triangles),
            dimensionDifference: {
                width: Math.abs(info1.dimensions.width - info2.dimensions.width),
                height: Math.abs(info1.dimensions.height - info2.dimensions.height),
                depth: Math.abs(info1.dimensions.depth - info2.dimensions.depth)
            }
        };
    }

    // Create a heatmap showing differences (simplified implementation)
    createDifferenceHeatmap() {
        // This would require more complex implementation in a real app
        // For now, we'll return a mock implementation
        return {
            status: 'heatmap_created',
            description: 'Differences highlighted in the 3D view',
            metrics: this.calculateDifferences()
        };
    }

    // Get model information
    getModelInfo(geometry) {
        geometry.computeBoundingBox();
        const bbox = geometry.boundingBox;
        const size = new THREE.Vector3();
        bbox.getSize(size);

        const triCount = geometry.attributes.position.count / 3;
        const vertCount = geometry.attributes.position.count;

        // Calculate approximate volume (simplified approach)
        const volume = size.x * size.y * size.z;

        return {
            triangles: triCount,
            vertices: vertCount,
            dimensions: {
                width: size.x,
                height: size.y,
                depth: size.z
            },
            volume: volume,
            boundingBox: bbox
        };
    }

    // Align models for better comparison
    alignModels(alignmentType = 'center') {
        if (!this.models.model1 || !this.models.model2) return;
        
        switch(alignmentType) {
            case 'center':
                // Center both models at origin
                this.centerModel(this.models.model1);
                this.centerModel(this.models.model2);
                this.models.model2.position.x = 3; // Space them out
                break;
                
            case 'bottom':
                // Align both models at the same base height
                this.alignToBottom(this.models.model1);
                this.alignToBottom(this.models.model2);
                this.models.model2.position.x = 3;
                break;
        }
    }

    centerModel(model) {
        model.geometry.computeBoundingBox();
        const center = model.geometry.boundingBox.getCenter(new THREE.Vector3());
        model.geometry.translate(-center.x, -center.y, -center.z);
        model.position.copy(center);
    }

    alignToBottom(model) {
        model.geometry.computeBoundingBox();
        const min = model.geometry.boundingBox.min;
        model.position.y = -min.y;
    }
}