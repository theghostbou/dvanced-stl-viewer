// js/features/analysis/stlAnalysis.js
class STLAnalysis {
    constructor() {
        this.materialDensities = {
            'PLA': 1.24,      // g/cm³
            'ABS': 1.04,      // g/cm³
            'PETG': 1.27,     // g/cm³
            'NYLON': 1.15,    // g/cm³
            'TPU': 1.20,      // g/cm³
            'RESIN': 1.10,    // g/cm³ (Standard resin)
            'STEEL': 7.85,    // g/cm³
            'ALUMINUM': 2.70, // g/cm³
            'WOOD': 0.60,     // g/cm³ (PLA wood fill)
            'CARBON': 1.30    // g/cm³ (PLA carbon fiber)
        };
    }

    // Calculate precise volume in mm³ with 0.01 accuracy
    calculateVolume(geometry) {
        const positionAttribute = geometry.attributes.position;
        const vertices = positionAttribute.array;
        
        // Use the triangular mesh to calculate volume using Signed Volume formula
        let totalVolume = 0;
        
        for (let i = 0; i < positionAttribute.count; i += 3) {
            // Get the 3 vertices of the triangle face
            const v1 = new THREE.Vector3(
                vertices[i * 3],
                vertices[i * 3 + 1],
                vertices[i * 3 + 2]
            );
            
            const v2 = new THREE.Vector3(
                vertices[i * 3 + 3],
                vertices[i * 3 + 4],
                vertices[i * 3 + 5]
            );
            
            const v3 = new THREE.Vector3(
                vertices[i * 3 + 6],
                vertices[i * 3 + 7],
                vertices[i * 3 + 8]
            );
            
            // Calculate signed volume of tetrahedron formed by triangle and origin
            const volume = this.calculateTetrahedronVolume(v1, v2, v3);
            totalVolume += volume;
        }
        
        // Convert to mm³ (assuming input is already in mm)
        return Math.abs(totalVolume.toFixed(2));
    }
    
    // Calculate volume of tetrahedron defined by 3 points and origin
    calculateTetrahedronVolume(v1, v2, v3) {
        // Volume = (1/6) * |det([v1, v2, v3])|
        // Which equals (1/6) * |v1 · (v2 × v3)|
        const crossProduct = new THREE.Vector3();
        crossProduct.crossVectors(v2.clone().sub(new THREE.Vector3(0,0,0)), v3.clone().sub(new THREE.Vector3(0,0,0)));
        const dotProduct = v1.clone().sub(new THREE.Vector3(0,0,0)).dot(crossProduct);
        return dotProduct / 6.0;
    }

    // Calculate weight based on material
    calculateWeight(volume_mm3, material = 'PLA') {
        const density = this.materialDensities[material] || this.materialDensities['PLA'];
        // Convert mm³ to cm³ (divide by 1000) then multiply by density
        const volume_cm3 = volume_mm3 / 1000;
        return (volume_cm3 * density).toFixed(2);
    }

    // Analyze wall thickness across the mesh
    analyzeWallThickness(geometry, samplePoints = 1000) {
        const positionAttribute = geometry.attributes.position;
        const vertices = positionAttribute.array;
        
        // For a more realistic wall thickness analysis, we'd need to:
        // 1. Calculate surface normals
        // 2. Use raycasting to measure thickness at multiple points
        // 3. Return statistics and problematic areas
        
        // Simplified approach: calculate edge lengths to estimate minimum thickness
        let minLength = Infinity;
        let maxLength = 0;
        let totalLength = 0;
        
        for (let i = 0; i < positionAttribute.count; i += 3) {
            // Get the 3 vertices of the triangle face
            const v1 = new THREE.Vector3(
                vertices[i * 3],
                vertices[i * 3 + 1],
                vertices[i * 3 + 2]
            );
            
            const v2 = new THREE.Vector3(
                vertices[i * 3 + 3],
                vertices[i * 3 + 4],
                vertices[i * 3 + 5]
            );
            
            const v3 = new THREE.Vector3(
                vertices[i * 3 + 6],
                vertices[i * 3 + 7],
                vertices[i * 3 + 8]
            );
            
            // Calculate the three edge lengths of the triangle
            const e1 = v1.distanceTo(v2);
            const e2 = v2.distanceTo(v3);
            const e3 = v3.distanceTo(v1);
            
            // Track min/max lengths
            minLength = Math.min(minLength, e1, e2, e3);
            maxLength = Math.max(maxLength, e1, e2, e3);
            totalLength += e1 + e2 + e3;
        }
        
        const avgEdgeLength = totalLength / (positionAttribute.count * 3);
        
        return {
            minThickness: minLength.toFixed(3),
            maxThickness: maxLength.toFixed(3),
            avgThickness: avgEdgeLength.toFixed(3),
            criticalAreas: [] // In a full implementation, this would identify thin areas
        };
    }

    // Detect thin areas that might cause printing issues
    detectThinAreas(geometry, threshold = 1.0) {
        const positionAttribute = geometry.attributes.position;
        const vertices = positionAttribute.array;
        
        // Simplified - identify triangles with at least one edge shorter than threshold
        const thinAreas = [];
        
        for (let i = 0; i < positionAttribute.count; i += 3) {
            const v1 = new THREE.Vector3(
                vertices[i * 3],
                vertices[i * 3 + 1],
                vertices[i * 3 + 2]
            );
            
            const v2 = new THREE.Vector3(
                vertices[i * 3 + 3],
                vertices[i * 3 + 4],
                vertices[i * 3 + 5]
            );
            
            const v3 = new THREE.Vector3(
                vertices[i * 3 + 6],
                vertices[i * 3 + 7],
                vertices[i * 3 + 8]
            );
            
            // Calculate the three edge lengths of the triangle
            const e1 = v1.distanceTo(v2);
            const e2 = v2.distanceTo(v3);
            const e3 = v3.distanceTo(v1);
            
            // If any edge is smaller than the threshold, mark as thin
            if (e1 < threshold || e2 < threshold || e3 < threshold) {
                thinAreas.push({
                    triangleIndex: i,
                    edgeLengths: [e1, e2, e3],
                    minEdge: Math.min(e1, e2, e3)
                });
            }
        }
        
        return {
            count: thinAreas.length,
            areas: thinAreas,
            threshold: threshold
        };
    }

    // Get comprehensive analysis for a model
    getAnalysisReport(geometry, material = 'PLA') {
        const volume = this.calculateVolume(geometry);
        const weight = this.calculateWeight(volume, material);
        const wallThickness = this.analyzeWallThickness(geometry);
        const thinAreas = this.detectThinAreas(geometry, 1.0);
        
        return {
            volume_mm3: parseFloat(volume),
            weight_g: parseFloat(weight),
            wallThickness: wallThickness,
            thinAreas: thinAreas,
            material: material,
            density_gcm3: this.materialDensities[material] || this.materialDensities['PLA']
        };
    }
}