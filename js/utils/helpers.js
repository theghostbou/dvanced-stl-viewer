// js/utils/math.js
class MathUtils {
    static clamp(value, min, max) {
        return Math.min(Math.max(value, min), max);
    }

    static lerp(start, end, amt) {
        return start + (end - start) * amt;
    }

    static map(value, inputMin, inputMax, outputMin, outputMax) {
        return (value - inputMin) * (outputMax - outputMin) / (inputMax - inputMin) + outputMin;
    }
}

// js/utils/helpers.js
class Helpers {
    static addGrid(scene) {
        const grid = new THREE.GridHelper(10, 10, 0x444444, 0x222222);
        scene.add(grid);
        return grid;
    }

    static addAxes(scene) {
        const axes = new THREE.AxesHelper(2);
        scene.add(axes);
        return axes;
    }

    static addLighting(scene) {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
        scene.add(ambientLight);

        // Directional light
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(1, 1, 1);
        directionalLight.castShadow = true;
        scene.add(directionalLight);

        // Add hemisphere light for more natural lighting
        const hemisphereLight = new THREE.HemisphereLight(0xffffbb, 0x080820, 0.5);
        scene.add(hemisphereLight);

        return { ambientLight, directionalLight, hemisphereLight };
    }

    static createModel(geometry, color = 0xff6b35) {
        const material = new THREE.MeshPhongMaterial({
            color: color,
            specular: 0x111111,
            shininess: 200,
            side: THREE.DoubleSide
        });

        const model = new THREE.Mesh(geometry, material);
        return model;
    }

    static centerModelAtOrigin(geometry) {
        geometry.computeBoundingBox();
        const center = geometry.boundingBox.getCenter(new THREE.Vector3());
        geometry.translate(-center.x, -center.y, -center.z);
        return center;
    }

    static calculateModelMetrics(geometry) {
        const bbox = geometry.boundingBox;
        const size = new THREE.Vector3();
        bbox.getSize(size);

        const triCount = geometry.attributes.position.count / 3;
        const vertCount = geometry.attributes.position.count;

        // Calculate approximate volume (simplified approach)
        const volume = size.x * size.y * size.z;

        // Calculate surface area approx
        const surfaceArea = 2 * (size.x * size.y + size.y * size.z + size.z * size.x);

        return {
            triangles: triCount,
            vertices: vertCount,
            dimensions: {
                width: size.x,
                height: size.y,
                depth: size.z
            },
            boundingBox: bbox,
            volume: volume,
            surfaceArea: surfaceArea,
            format: 'Binary STL'
        };
    }
}