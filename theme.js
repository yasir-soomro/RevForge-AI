// theme.js - Handles Light/Dark Mode Toggling

const ThemeSvc = {
    themeKey: 'revforge_theme',

    init() {
        // Determine the initial theme
        const savedTheme = localStorage.getItem(this.themeKey);
        const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;

        // Default to dark unless explicit light theme saved or system prefers light and no save
        let initialTheme = 'dark';
        if (savedTheme === 'light' || (!savedTheme && prefersLight)) {
            initialTheme = 'light';
        }

        this.setTheme(initialTheme);
    },

    setTheme(themeName) {
        document.documentElement.setAttribute('data-theme', themeName);
        localStorage.setItem(this.themeKey, themeName);
    },

    toggle() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        this.setTheme(newTheme);
    }
};

// Initialize immediately to prevent FOUC (Flash of Unstyled Content)
ThemeSvc.init();

// Hook up buttons when the DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const toggles = document.querySelectorAll('.theme-toggle');
    toggles.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            ThemeSvc.toggle();
        });
    });
});
