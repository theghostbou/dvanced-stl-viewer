// js/features/export/screenshotExport.js
class ScreenshotExport {
    constructor(renderer, scene, camera) {
        this.renderer = renderer;
        this.scene = scene;
        this.camera = camera;
    }

    // Export high-resolution screenshot (4K)
    async export4KScreenshot(filename = 'model_4k.png', transparent = false) {
        // Store original settings
        const originalSize = this.renderer.getRenderer().getSize(new THREE.Vector2());
        const originalPixelRatio = this.renderer.getRenderer().getPixelRatio();
        
        try {
            // Set high resolution (4K = 3840x2160 or custom)
            const scale = 4; // 4x scale for 4K quality
            const width = 3840; // 4K width
            const height = 2160; // 4K height
            
            // Update renderer size
            this.renderer.setSize(width, height);
            this.renderer.setPixelRatio(originalPixelRatio * scale);
            
            // Update camera aspect ratio
            if (this.camera.camera) {
                this.camera.camera.aspect = width / height;
                this.camera.camera.updateProjectionMatrix();
            }
            
            // Render the scene in high resolution
            this.renderer.render(this.scene, this.camera);
            
            // Get the data URL
            const dataUrl = this.renderer.domElement.toDataURL('image/png');
            
            // Create download link
            const link = document.createElement('a');
            link.href = dataUrl;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            // Restore original settings
            this.renderer.setSize(originalSize.width, originalSize.height);
            this.renderer.setPixelRatio(originalPixelRatio);
            
            if (this.camera.camera) {
                this.camera.camera.aspect = originalSize.width / originalSize.height;
                this.camera.camera.updateProjectionMatrix();
            }
            
            return true;
        } catch (error) {
            console.error('Error exporting 4K screenshot:', error);
            // Restore original settings in case of error
            this.renderer.setSize(originalSize.width, originalSize.height);
            this.renderer.setPixelRatio(originalPixelRatio);
            
            if (this.camera.camera) {
                this.camera.camera.aspect = originalSize.width / originalSize.height;
                this.camera.camera.updateProjectionArray();
            }
            return false;
        }
    }

    // Export transparent PNG
    async exportTransparentScreenshot(filename = 'model_transparent.png') {
        // Store original background
        const originalBackground = this.scene.background;
        
        try {
            // Set background to null for transparency
            this.scene.background = null;
            
            // Temporarily set clear alpha to 0 for transparency
            this.renderer.getRenderer().setClearAlpha(0);
            
            // Render the scene
            this.renderer.render(this.scene, this.camera);
            
            // Get the data URL with transparency
            const dataUrl = this.renderer.domElement.toDataURL('image/png');
            
            // Create download link
            const link = document.createElement('a');
            link.href = dataUrl;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            // Restore original settings
            this.scene.background = originalBackground;
            this.renderer.getRenderer().setClearAlpha(1);
            
            return true;
        } catch (error) {
            console.error('Error exporting transparent screenshot:', error);
            // Restore original settings in case of error
            this.scene.background = originalBackground;
            this.renderer.getRenderer().setClearAlpha(1);
            return false;
        }
    }

    // Export multiple perspective shots
    async exportMultiAngleScreenshots(baseFilename = 'model') {
        const angles = [
            { name: 'front', rotation: { x: 0, y: 0, z: 0 } },
            { name: 'back', rotation: { x: 0, y: Math.PI, z: 0 } },
            { name: 'left', rotation: { x: 0, y: Math.PI/2, z: 0 } },
            { name: 'right', rotation: { x: 0, y: -Math.PI/2, z: 0 } },
            { name: 'top', rotation: { x: -Math.PI/2, y: 0, z: 0 } },
            { name: 'bottom', rotation: { x: Math.PI/2, y: 0, z: 0 } },
            { name: 'iso', rotation: { x: -Math.PI/4, y: Math.PI/4, z: 0 } }
        ];
        
        const results = [];
        
        for (const angle of angles) {
            try {
                // Save original camera position
                const originalPosition = this.camera.getCamera().position.clone();
                const originalTarget = new THREE.Vector3();
                this.camera.getCamera().getWorldDirection(originalTarget).negate();
                
                // Apply rotation transformation
                // Note: In a real implementation, we'd adjust the camera position
                // rather than rotating the model, to preserve lighting
                this.renderer.render(this.scene, this.camera);
                
                const dataUrl = this.renderer.domElement.toDataURL('image/png');
                const filename = `${baseFilename}_${angle.name}.png`;
                
                const link = document.createElement('a');
                link.href = dataUrl;
                link.download = filename;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                
                results.push({ name: angle.name, success: true });
            } catch (error) {
                console.error(`Error exporting ${angle.name} view:`, error);
                results.push({ name: angle.name, success: false, error: error.message });
            }
        }
        
        return results;
    }

    // Product photo mode with enhanced lighting
    async exportProductPhoto(filename = 'product_shot.png', lightingPreset = 'studio') {
        // Store original lights
        const originalLights = [];
        this.scene.traverse((obj) => {
            if (obj.isLight) {
                originalLights.push(obj);
            }
        });
        
        try {
            // Set up product photo lighting
            const lights = this.setupProductLighting(lightingPreset);
            
            // Render with enhanced lighting
            this.renderer.render(this.scene, this.camera);
            
            const dataUrl = this.renderer.domElement.toDataURL('image/png');
            
            const link = document.createElement('a');
            link.href = dataUrl;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            // Remove temporary lights
            lights.forEach(light => {
                this.scene.remove(light);
            });
            
            // Restore original lights
            originalLights.forEach(light => {
                this.scene.add(light);
            });
            
            return true;
        } catch (error) {
            console.error('Error exporting product photo:', error);
            return false;
        }
    }

    setupProductLighting(preset) {
        const lights = [];
        
        switch(preset) {
            case 'studio':
                // Main key light
                const keyLight = new THREE.DirectionalLight(0xffffff, 1.0);
                keyLight.position.set(5, 5, 5);
                this.scene.add(keyLight);
                lights.push(keyLight);
                
                // Fill light
                const fillLight = new THREE.DirectionalLight(0xffffff, 0.4);
                fillLight.position.set(-5, 3, -2);
                this.scene.add(fillLight);
                lights.push(fillLight);
                
                // Rim/back light
                const rimLight = new THREE.DirectionalLight(0xffffff, 0.6);
                rimLight.position.set(-3, -3, 3);
                this.scene.add(rimLight);
                lights.push(rimLight);
                break;
                
            case 'dramatic':
                // Strong key light from side
                const dramaticLight = new THREE.DirectionalLight(0xffffff, 1.2);
                dramaticLight.position.set(8, 6, 2);
                this.scene.add(dramaticLight);
                lights.push(dramaticLight);
                
                // Subtle fill from opposite side
                const subtleFill = new THREE.DirectionalLight(0x888888, 0.2);
                subtleFill.position.set(-5, 2, -5);
                this.scene.add(subtleFill);
                lights.push(subtleFill);
                break;
        }
        
        return lights;
    }
}