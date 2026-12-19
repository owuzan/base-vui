export type ThemePreference = 'light' | 'dark' | 'system'

export const THEME_KEY = 'theme'

/**
 * Runs inline in <head> before first paint: applies the stored preference so there is no flash.
 * `data-theme` holds the preference, `data-mode` the resolved color mode.
 */
export const themeScript = `(()=>{var d=document.documentElement,p;try{p=localStorage.getItem('${THEME_KEY}')}catch(e){}if(p!=='light'&&p!=='dark')p='system';d.dataset.theme=p;d.dataset.mode=p==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):p})()`
