/** Before the first paint: the theme chosen last time. */
export const THEME_SCRIPT = `try{document.documentElement.classList.toggle('dark',localStorage.getItem('theme') === 'dark')}catch(e){}`;
