import { ref, watch } from 'vue';

const THEME_KEY = 'app-theme';
const currentTheme = ref(localStorage.getItem(THEME_KEY) || 'auto');

export const initTheme = () => {
  applyTheme(currentTheme.value);
  
  // Listen for system theme changes if in auto mode
  if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
      if (currentTheme.value === 'auto') {
        applyTheme('auto');
      }
    });
  }
};

export const setTheme = (theme) => {
  currentTheme.value = theme;
  localStorage.setItem(THEME_KEY, theme);
  applyTheme(theme);
};

export const getTheme = () => currentTheme;

const applyTheme = (theme) => {
  const root = document.documentElement;
  let isDark = false;

  if (theme === 'auto') {
    isDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  } else {
    isDark = theme === 'dark';
  }

  if (isDark) {
    root.classList.add('dark');
    root.setAttribute('data-theme', 'dark');
  } else {
    root.classList.remove('dark');
    root.setAttribute('data-theme', 'light');
  }
};
