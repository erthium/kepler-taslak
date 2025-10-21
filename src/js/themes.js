// Theme management functionality

function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    saveTheme(theme);
}

function loadTheme() {
    const savedTheme = loadSavedTheme();
    const themeSelect = document.getElementById('themeSelect');
    themeSelect.value = savedTheme;
    setTheme(savedTheme);
}

function initThemeSelector() {
    const themeSelect = document.getElementById('themeSelect');
    themeSelect.addEventListener('change', (e) => {
        setTheme(e.target.value);
    });
}
