// js/ui/sidebar.js
class Sidebar {
    constructor(renderer, controls) {
        this.renderer = renderer;
        this.controls = controls;
        this.init();
    }

    init() {
        this.setupDisplayControls();
        this.setupToolControls();
    }

    setupDisplayControls() {
        // View mode selector
        const viewModeElement = document.getElementById('view-mode');
        if (viewModeElement) {
            viewModeElement.addEventListener('change', (e) => {
                this.renderer.setViewMode(e.target.value);
            });
        }
    }

    setupToolControls() {
        // Reset view button
        const resetViewElement = document.getElementById('reset-view');
        if (resetViewElement) {
            resetViewElement.addEventListener('click', () => {
                this.renderer.resetView();
            });
        }

        // Toggle grid button
        const toggleGridElement = document.getElementById('toggle-grid');
        if (toggleGridElement) {
            toggleGridElement.addEventListener('click', (e) => {
                const visible = this.renderer.grid.visible;
                this.renderer.toggleGrid(!visible);
                e.target.textContent = `Grid ${!visible ? 'on' : 'off'}`;
            });
        }

        // Toggle axes button
        const toggleAxisElement = document.getElementById('toggle-axis');
        if (toggleAxisElement) {
            toggleAxisElement.addEventListener('click', (e) => {
                const visible = this.renderer.axes.visible;
                this.renderer.toggleAxes(!visible);
                e.target.textContent = `Axes ${!visible ? 'on' : 'off'}`;
            });
        }
    }
}