// js/utils.js
class STLUtils {
    static validateSTLFile(file) {
        if (!file.name.toLowerCase().endsWith('.stl')) {
            throw new Error('Nur STL-Dateien werden unterstützt');
        }
        
        if (file.size > 100 * 1024 * 1024) { // 100MB limit
            throw new Error('Datei zu groß (max. 100MB)');
        }
        
        return true;
    }

    static formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    static debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
}