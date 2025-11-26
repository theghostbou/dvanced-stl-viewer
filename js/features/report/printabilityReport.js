// js/features/report/printabilityReport.js
class PrintabilityReport {
    constructor(model, material = 'PLA') {
        this.model = model;
        this.material = material;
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
        this.settings = {
            layerHeight: 0.2,  // mm
            wallThickness: 0.8, // mm
            infillDensity: 0.2, // 0-1
            supportAngle: 45,   // degrees
            printSpeed: 50,     // mm/s
            costPerGram: 0.05,  // $ per gram
            costPerML: 0.10     // $ per mL for resin
        };
    }

    // Calculate the optimal print orientation
    calculateOptimalOrientation() {
        if (!this.model) return null;

        // For now, use a simple algorithm to find the orientation with the lowest height
        // which typically requires fewer supports
        const box = new THREE.Box3().setFromObject(this.model);
        const size = new THREE.Vector3();
        box.getSize(size);

        // Calculate base area for different orientations
        const orientations = [
            { 
                name: 'default', 
                area: size.x * size.y, 
                height: size.z,
                rotation: { x: 0, y: 0, z: 0 }
            },
            { 
                name: 'rotated_x', 
                area: size.y * size.z, 
                height: size.x,
                rotation: { x: Math.PI/2, y: 0, z: 0 }
            },
            { 
                name: 'rotated_y', 
                area: size.x * size.z, 
                height: size.y,
                rotation: { x: 0, y: Math.PI/2, z: 0 }
            }
        ];

        // Sort by height (lower is better) and then by base area (larger is more stable)
        orientations.sort((a, b) => {
            if (a.height !== b.height) {
                return a.height - b.height;
            }
            return b.area - a.area; // Prefer larger base area
        });

        return orientations[0]; // Return the best orientation
    }

    // Analyze support requirements
    analyzeSupports() {
        if (!this.model) return null;

        // This is a simplified implementation
        // A full implementation would use raycasting to determine overhangs
        const box = new THREE.Box3().setFromObject(this.model);
        const size = new THREE.Vector3();
        box.getSize(size);
        
        // Estimation based on model dimensions and complexity
        const baseArea = size.x * size.y;
        const height = size.z;
        const overhangEstimate = Math.min(height / 50, 1.0); // Simple estimation
        
        return {
            needsSupports: overhangEstimate > 0.3,
            estimatedSupportVolume_cm3: baseArea * height * 0.0001 * overhangEstimate, // Rough estimation
            estimatedSupportWeight_g: 0,
            criticalAreas: [] // In a full implementation, this would include specific locations
        };
    }

    // Estimate print time
    estimatePrintTime() {
        if (!this.model) return null;

        const box = new THREE.Box3().setFromObject(this.model);
        const size = new THREE.Vector3();
        box.getSize(size);

        // Calculate number of layers
        const numLayers = Math.ceil(size.z / this.settings.layerHeight);
        
        // Estimate time based on model dimensions and number of layers
        // This is a very simplified calculation
        const estimatedTime_minutes = (numLayers * size.x * size.y) / this.settings.printSpeed * 0.05;
        
        return {
            totalMinutes: Math.round(estimatedTime_minutes),
            totalHours: parseFloat((estimatedTime_minutes / 60).toFixed(2)),
            layerCount: numLayers,
            printSpeed: this.settings.printSpeed
        };
    }

    // Calculate material consumption
    calculateMaterialConsumption() {
        if (!this.model) return null;

        // Get the geometry from the model
        const geometry = this.model.geometry;
        if (!geometry) return null;

        // Calculate volume using the analysis feature
        const analysis = new STLAnalysis();
        const volume_mm3 = analysis.calculateVolume(geometry);
        const volume_cm3 = volume_mm3 / 1000; // Convert mm³ to cm³

        // Calculate weight
        const density = this.materialDensities[this.material] || this.materialDensities['PLA'];
        const weight_g = volume_cm3 * density;

        return {
            volume_cm3: parseFloat(volume_cm3.toFixed(2)),
            volume_mm3: parseFloat(volume_mm3.toFixed(2)),
            weight_g: parseFloat(weight_g.toFixed(2)),
            material: this.material,
            density: density
        };
    }

    // Calculate costs
    calculateCosts(materialConsumption) {
        if (!materialConsumption) return null;

        let materialCost = 0;
        let totalCost = 0;

        // Calculate material cost
        if (this.material.includes('RESIN')) {
            // Resin calculated by volume (mL)
            materialCost = materialConsumption.volume_cm3 * this.settings.costPerML;
        } else {
            // Other materials calculated by weight (g)
            materialCost = materialConsumption.weight_g * this.settings.costPerGram;
        }

        // Add support material cost if needed
        const supports = this.analyzeSupports();
        if (supports && supports.needsSupports) {
            const supportMaterialCost = supports.estimatedSupportVolume_cm3 * this.settings.costPerML;
            materialCost += supportMaterialCost;
        }

        totalCost = materialCost;

        return {
            materialCost: parseFloat(materialCost.toFixed(2)),
            totalCost: parseFloat(totalCost.toFixed(2)),
            costPerGram: this.settings.costPerGram,
            costPerML: this.settings.costPerML
        };
    }

    // Generate comprehensive printability report
    generateReport() {
        if (!this.model) return null;

        const optimalOrientation = this.calculateOptimalOrientation();
        const supports = this.analyzeSupports();
        const printTime = this.estimatePrintTime();
        const materialConsumption = this.calculateMaterialConsumption();
        const costs = materialConsumption ? this.calculateCosts(materialConsumption) : null;

        // Calculate overall printability score (0-100)
        const score = this.calculatePrintabilityScore(
            supports, 
            printTime, 
            materialConsumption, 
            optimalOrientation
        );

        const report = {
            timestamp: new Date().toISOString(),
            modelInfo: {
                name: this.model.name || 'unknown',
                vertices: this.model.geometry?.attributes?.position?.count || 0,
                triangles: this.model.geometry ? this.model.geometry.attributes.position.count / 3 : 0
            },
            optimalOrientation,
            supports,
            printTime,
            materialConsumption,
            costs,
            printabilityScore: Math.round(score),
            printabilityLevel: this.getPrintabilityLevel(score),
            recommendations: this.generateRecommendations(score, supports, materialConsumption),
            warnings: this.generateWarnings(optimalOrientation, supports, materialConsumption)
        };

        return report;
    }

    // Calculate printability score (0-100)
    calculatePrintabilityScore(supports, printTime, materialConsumption, orientation) {
        let score = 100;

        // Deduct points for needing supports
        if (supports && supports.needsSupports) {
            score -= 20;
        }

        // Deduct points for very long print times (> 24h)
        if (printTime && printTime.totalHours > 24) {
            score -= 20;
        } else if (printTime && printTime.totalHours > 12) {
            score -= 10;
        }

        // Deduct points for very large material consumption
        if (materialConsumption && materialConsumption.weight_g > 500) { // > 500g
            score -= 15;
        } else if (materialConsumption && materialConsumption.weight_g > 200) { // > 200g
            score -= 5;
        }

        // Bonus for good orientation (lower height)
        if (orientation) {
            const heightRatio = orientation.height / Math.max(orientation.height, 50); // Normalize
            if (heightRatio < 0.5) {
                score += 10;
            }
        }

        // Ensure score is between 0 and 100
        return Math.max(0, Math.min(100, score));
    }

    // Get printability level based on score
    getPrintabilityLevel(score) {
        if (score >= 85) return 'Excellent';
        if (score >= 70) return 'Good';
        if (score >= 50) return 'Fair';
        if (score >= 30) return 'Poor';
        return 'Not printable';
    }

    // Generate recommendations
    generateRecommendations(score, supports, materialConsumption) {
        const recommendations = [];

        if (supports && supports.needsSupports) {
            recommendations.push('Consider orienting the model to minimize overhangs');
        }

        if (materialConsumption && materialConsumption.weight_g > 300) {
            recommendations.push('Consider hollowing the model to reduce material usage');
        }

        if (score < 70) {
            recommendations.push('Model geometry may require repair or optimization');
        }

        if (recommendations.length === 0) {
            recommendations.push('Model is ready for printing');
        }

        return recommendations;
    }

    // Generate warnings
    generateWarnings(orientation, supports, materialConsumption) {
        const warnings = [];

        if (supports && supports.needsSupports) {
            warnings.push('Support structures will be required');
        }

        if (materialConsumption && materialConsumption.weight_g > 400) {
            warnings.push('Large amount of material required - print cost may be high');
        }

        if (orientation && orientation.height > 200) { // > 200mm
            warnings.push('Model height is quite large - check printer build volume');
        }

        return warnings;
    }

    // Export report as PDF (simulated)
    async exportPDF(report, filename = 'printability_report.pdf') {
        // This is a simulation - in a real implementation we'd use a library like jsPDF
        console.log('PDF Export would generate:', filename);
        console.log('Report:', report);
        
        // Create a data URL representation of the report to simulate PDF generation
        const reportText = this.formatReportAsText(report);
        const blob = new Blob([reportText], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        URL.revokeObjectURL(url);
        
        return true;
    }

    // Format report as text for PDF simulation
    formatReportAsText(report) {
        return `
3D Printability Report
Generated: ${report.timestamp}

Model Information:
- Vertices: ${report.modelInfo.vertices}
- Triangles: ${report.modelInfo.triangles}

Optimal Orientation:
- Approach: ${report.optimalOrientation.name}
- Base Area: ${(report.optimalOrientation.area).toFixed(2)} mm²
- Height: ${(report.optimalOrientation.height).toFixed(2)} mm

Print Time Estimation:
- Total Time: ${report.printTime?.totalHours} hours (${report.printTime?.totalMinutes} minutes)
- Layer Count: ${report.printTime?.layerCount}

Material Consumption:
- Volume: ${report.materialConsumption?.volume_cm3} cm³ (${report.materialConsumption?.volume_mm3} mm³)
- Weight: ${report.materialConsumption?.weight_g} g
- Material: ${report.materialConsumption?.material}

Cost Estimation:
- Material Cost: $${report.costs?.materialCost}
- Total Cost: $${report.costs?.totalCost}

Printability:
- Score: ${report.printabilityScore}/100 (${report.printabilityLevel})
- Supports needed: ${report.supports?.needsSupports ? 'Yes' : 'No'}

Recommendations:
${report.recommendations?.map(r => `- ${r}`).join('\n')}

Warnings:
${report.warnings?.map(w => `- ${w}`).join('\n')}
        `.trim();
    }
}