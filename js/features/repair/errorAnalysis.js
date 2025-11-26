// js/features/repair/errorAnalysis.js
class ErrorAnalysis {
    constructor() {
        this.errorTypes = {
            HOLES: 'holes',
            NON_MANIFOLD: 'non_manifold',
            BAD_NORMALS: 'bad_normals',
            SELF_INTERSECTING: 'self_intersecting'
        };
    }

    // Detect holes in the mesh (edges connected to only one face)
    detectHoles(geometry) {
        const position = geometry.attributes.position.array;
        const holes = [];
        
        // Create edge map to track which edges are connected to how many faces
        const edgeMap = new Map();
        
        // Process all triangles
        for (let i = 0; i < position.length; i += 9) { // 3 vertices * 3 components = 9
            const v1 = [position[i], position[i+1], position[i+2]];
            const v2 = [position[i+3], position[i+4], position[i+5]];
            const v3 = [position[i+6], position[i+7], position[i+8]];
            
            // Create edges (sorted by vertex indices to ensure uniqueness)
            const edges = [
                this.createEdgeKey(v1, v2),
                this.createEdgeKey(v2, v3),
                this.createEdgeKey(v3, v1)
            ];
            
            edges.forEach(edge => {
                if (edgeMap.has(edge)) {
                    edgeMap.set(edge, edgeMap.get(edge) + 1);
                } else {
                    edgeMap.set(edge, 1);
                }
            });
        }
        
        // Find edges that appear only once (boundaries/holes)
        for (const [edgeKey, count] of edgeMap) {
            if (count === 1) {
                holes.push(edgeKey);
            }
        }
        
        return {
            count: holes.length,
            edges: holes,
            severity: holes.length > 10 ? 'high' : holes.length > 0 ? 'medium' : 'low'
        };
    }

    // Create a unique key for an edge regardless of vertex order
    createEdgeKey(v1, v2) {
        // Convert vertices to strings with limited precision to handle floating point errors
        const formatVertex = (v) => `${v[0].toFixed(4)},${v[1].toFixed(4)},${v[2].toFixed(4)}`;
        const v1Str = formatVertex(v1);
        const v2Str = formatVertex(v2);
        
        // Return sorted key to ensure v1,v2 and v2,v1 create the same key
        return v1Str < v2Str ? `${v1Str}|${v2Str}` : `${v2Str}|${v1Str}`;
    }

    // Detect non-manifold edges (edges connected to more than 2 faces)
    detectNonManifoldEdges(geometry) {
        const position = geometry.attributes.position.array;
        const nonManifoldEdges = [];
        
        // Create edge map to track which edges are connected to how many faces
        const edgeMap = new Map();
        
        // Process all triangles
        for (let i = 0; i < position.length; i += 9) {
            const v1 = [position[i], position[i+1], position[i+2]];
            const v2 = [position[i+3], position[i+4], position[i+5]];
            const v3 = [position[i+6], position[i+7], position[i+8]];
            
            // Create edges (sorted by vertex indices to ensure uniqueness)
            const edges = [
                this.createEdgeKey(v1, v2),
                this.createEdgeKey(v2, v3),
                this.createEdgeKey(v3, v1)
            ];
            
            edges.forEach(edge => {
                if (edgeMap.has(edge)) {
                    edgeMap.set(edge, edgeMap.get(edge) + 1);
                } else {
                    edgeMap.set(edge, 1);
                }
            });
        }
        
        // Find edges that appear more than twice (non-manifold)
        for (const [edgeKey, count] of edgeMap) {
            if (count > 2) {
                nonManifoldEdges.push({ edge: edgeKey, count: count });
            }
        }
        
        return {
            count: nonManifoldEdges.length,
            edges: nonManifoldEdges,
            severity: nonManifoldEdges.length > 5 ? 'high' : nonManifoldEdges.length > 0 ? 'medium' : 'low'
        };
    }

    // Detect inconsistent face normals
    detectBadNormals(geometry) {
        const position = geometry.attributes.position.array;
        const badNormals = [];
        let totalNormalConsistency = 0;
        
        for (let i = 0; i < position.length; i += 9) {
            const v1 = new THREE.Vector3(position[i], position[i+1], position[i+2]);
            const v2 = new THREE.Vector3(position[i+3], position[i+4], position[i+5]);
            const v3 = new THREE.Vector3(position[i+6], position[i+7], position[i+8]);
            
            // Calculate face normal using cross product
            const edge1 = new THREE.Vector3().subVectors(v2, v1);
            const edge2 = new THREE.Vector3().subVectors(v3, v1);
            const normal = new THREE.Vector3().crossVectors(edge1, edge2);
            normal.normalize();
            
            // Check if normal is valid (not NaN or infinite)
            if (isNaN(normal.x) || isNaN(normal.y) || isNaN(normal.z) ||
                !isFinite(normal.x) || !isFinite(normal.y) || !isFinite(normal.z)) {
                badNormals.push({
                    faceIndex: i / 9,
                    vertices: [v1, v2, v3],
                    normal: normal
                });
            }
            
            // Accumulate consistency measure
            totalNormalConsistency += normal.length();
        }
        
        return {
            count: badNormals.length,
            faces: badNormals,
            averageConsistency: totalNormalConsistency / (position.length / 9),
            severity: badNormals.length > 10 ? 'high' : badNormals.length > 0 ? 'medium' : 'low'
        };
    }

    // Get comprehensive error analysis
    analyzeModel(geometry) {
        const holes = this.detectHoles(geometry);
        const nonManifold = this.detectNonManifoldEdges(geometry);
        const badNormals = this.detectBadNormals(geometry);
        
        const totalErrors = holes.count + nonManifold.count + badNormals.count;
        const severity = totalErrors > 20 ? 'high' : totalErrors > 5 ? 'medium' : totalErrors > 0 ? 'low' : 'none';
        
        return {
            totalErrors,
            severity,
            holes,
            nonManifoldEdges: nonManifold,
            badNormals,
            isWatertight: holes.count === 0 && nonManifold.count === 0,
            isPrintable: severity === 'none' || severity === 'low'
        };
    }

    // Basic auto-repair functionality
    autoRepair(geometry) {
        const analysis = this.analyzeModel(geometry);
        const repairReport = {
            original: { ...analysis },
            repaired: { totalChanges: 0 },
            operations: []
        };
        
        // Create a new geometry since we can't modify the original directly
        const repairedGeometry = geometry.clone();
        
        // For now, this is a basic implementation
        // In a full implementation, we would use computational geometry libraries
        // or WebAssembly modules to perform actual repairs
        
        if (analysis.holes.count > 0) {
            // This would require sophisticated algorithms to fill holes
            repairReport.operations.push({
                type: 'hole_filling',
                attempted: true,
                success: false, // Placeholder - actual implementation would fill holes
                count: analysis.holes.count
            });
        }
        
        if (analysis.badNormals.count > 0) {
            // Recalculate normals
            repairedGeometry.computeVertexNormals();
            repairReport.operations.push({
                type: 'normal_recalculation',
                attempted: true,
                success: true,
                count: analysis.badNormals.count
            });
            repairReport.repaired.totalChanges += analysis.badNormals.count;
        }
        
        return {
            geometry: repairedGeometry,
            report: repairReport
        };
    }
}