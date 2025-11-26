// js/ui/colorpicker.js
class ColorPicker {
    constructor(renderer) {
        this.renderer = renderer;
        this.init();
    }

    init() {
        // Model color picker
        const modelColorElement = document.getElementById('model-color');
        if (modelColorElement) {
            modelColorElement.addEventListener('input', (e) => {
                this.renderer.setModelColor(e.target.value);
            });
        }

        // Background color picker
        const bgColorElement = document.getElementById('bg-color');
        if (bgColorElement) {
            bgColorElement.addEventListener('input', (e) => {
                this.renderer.setBackgroundColor(e.target.value);
            });
        }
    }

    setModelColor(color) {
        this.renderer.setModelColor(color);
    }

    setBackgroundColor(color) {
        this.renderer.setBackgroundColor(color);
    }
}