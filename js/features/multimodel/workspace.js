// js/features/multimodel/workspace.js
class MultiModelWorkspace {
    constructor(scene) {
        this.scene = scene;
        this.models = new Map(); // Store models by ID
        this.groups = new Map(); // Store model groups
        this.nextId = 1;
    }

    // Add a model to the workspace
    addModel(geometry, name = `Model ${this.nextId}`, position = new THREE.Vector3(0, 0, 0)) {
        const id = `model_${this.nextId++}`;
        
        // Create material for the model
        const material = new THREE.MeshPhongMaterial({ 
            color: this.getRandomColor(),
            side: THREE.DoubleSide
        });
        
        // Create mesh
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.copy(position);
        mesh.userData = {
            id: id,
            name: name,
            visible: true,
            locked: false
        };
        
        // Add to scene and internal storage
        this.scene.add(mesh);
        this.models.set(id, mesh);
        
        return {
            id: id,
            mesh: mesh,
            name: name,
            position: position
        };
    }

    // Remove a model from the workspace
    removeModel(id) {
        const model = this.models.get(id);
        if (model) {
            this.scene.remove(model);
            this.models.delete(id);
            return true;
        }
        return false;
    }

    // Get a specific model
    getModel(id) {
        return this.models.get(id);
    }

    // Get all models
    getAllModels() {
        return Array.from(this.models.values());
    }

    // Toggle visibility of a model
    toggleModelVisibility(id) {
        const model = this.models.get(id);
        if (model) {
            model.visible = !model.visible;
            model.userData.visible = model.visible;
            return model.visible;
        }
        return false;
    }

    // Set visibility for a model
    setModelVisibility(id, visible) {
        const model = this.models.get(id);
        if (model) {
            model.visible = visible;
            model.userData.visible = visible;
            return true;
        }
        return false;
    }

    // Set color for a model
    setModelColor(id, color) {
        const model = this.models.get(id);
        if (model && model.material) {
            model.material.color.set(color);
            return true;
        }
        return false;
    }

    // Transform a model (position, rotation, scale)
    transformModel(id, transform) {
        const model = this.models.get(id);
        if (!model) return false;
        
        if (transform.position) {
            model.position.copy(transform.position);
        }
        
        if (transform.rotation) {
            model.rotation.set(transform.rotation.x, transform.rotation.y, transform.rotation.z);
        }
        
        if (transform.scale) {
            model.scale.set(transform.scale.x, transform.scale.y, transform.scale.z);
        }
        
        return true;
    }

    // Create a group of models
    createGroup(ids, groupName) {
        const groupId = `group_${Date.now()}`;
        const group = new THREE.Group();
        group.userData = {
            id: groupId,
            name: groupName,
            models: ids
        };
        
        // Add specified models to the group
        for (const id of ids) {
            const model = this.models.get(id);
            if (model) {
                // Remove from scene and add to group
                this.scene.remove(model);
                group.add(model);
            }
        }
        
        // Add group to scene
        this.scene.add(group);
        this.groups.set(groupId, group);
        
        return {
            id: groupId,
            group: group,
            models: ids
        };
    }

    // Ungroup models
    ungroup(groupId) {
        const group = this.groups.get(groupId);
        if (!group) return false;
        
        // Remove each model from group and add back to scene
        const modelsInGroup = [];
        group.children.forEach(child => {
            if (child.userData && child.userData.id) {
                modelsInGroup.push(child.userData.id);
            }
            this.scene.add(child);
        });
        
        // Remove group from scene and map
        this.scene.remove(group);
        this.groups.delete(groupId);
        
        return modelsInGroup;
    }

    // Move models to new positions
    moveModels(modelPositions) {
        let successCount = 0;
        
        for (const [id, position] of Object.entries(modelPositions)) {
            const model = this.models.get(id);
            if (model && position instanceof THREE.Vector3) {
                model.position.copy(position);
                successCount++;
            }
        }
        
        return { successCount, totalCount: Object.keys(modelPositions).length };
    }

    // Get workspace statistics
    getWorkspaceStats() {
        return {
            modelCount: this.models.size,
            groupCount: this.groups.size,
            totalVertices: this.calculateTotalVertices(),
            visibleCount: this.calculateVisibleCount()
        };
    }

    // Calculate total vertices in workspace
    calculateTotalVertices() {
        let total = 0;
        for (const model of this.models.values()) {
            if (model.geometry && model.geometry.attributes && model.geometry.attributes.position) {
                total += model.geometry.attributes.position.count;
            }
        }
        return total;
    }

    // Calculate how many models are currently visible
    calculateVisibleCount() {
        let count = 0;
        for (const model of this.models.values()) {
            if (model.visible) count++;
        }
        return count;
    }

    // Clear all models from workspace
    clearWorkspace() {
        // Remove all models from scene
        for (const model of this.models.values()) {
            this.scene.remove(model);
        }
        
        // Remove all groups from scene
        for (const group of this.groups.values()) {
            this.scene.remove(group);
        }
        
        // Clear internal collections
        this.models.clear();
        this.groups.clear();
        
        return { modelsRemoved: true, groupsRemoved: true };
    }

    // Get random color for new models
    getRandomColor() {
        const colors = [
            0xff6b35, 0x4a90e2, 0x7ed321, 0xf5a623, 
            0xbd10e0, 0x50e3c2, 0xb8e986, 0xd0021b
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    // Batch transform operations
    batchTransform(transformations) {
        const results = [];
        
        for (const [id, transform] of Object.entries(transformations)) {
            const success = this.transformModel(id, transform);
            results.push({ id, success, transform });
        }
        
        return results;
    }

    // Get model information
    getModelInfo(id) {
        const model = this.models.get(id);
        if (!model) return null;
        
        return {
            id: model.userData.id,
            name: model.userData.name,
            visible: model.userData.visible,
            position: model.position.clone(),
            rotation: model.rotation.clone(),
            scale: model.scale.clone(),
            vertices: model.geometry ? model.geometry.attributes.position.count : 0,
            material: model.material ? model.material.color.getHexString() : null
        };
    }
}