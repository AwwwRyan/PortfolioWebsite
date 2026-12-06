export type Theme = "blueprint" | "night";

/** Only a manual choice that differs from the system is stored; otherwise the site follows the system. */
export const THEME_KEY = "theme";

export const systemTheme = (): Theme =>
  matchMedia("(prefers-color-scheme: dark)").matches ? "night" : "blueprint";

export function storedTheme(): Theme | null {
  try {
    const t = localStorage.getItem(THEME_KEY);
    return t === "night" || t === "blueprint" ? t : null;
  } catch {
    return null; // storage blocked: follow the system
  }
}

/** Runs in <head> before first paint so the page never flashes the wrong theme. */
export const themeScript = `(function(){var d=document.documentElement,t=matchMedia("(prefers-color-scheme: dark)").matches?"night":"blueprint";try{var s=localStorage.getItem("${THEME_KEY}");if(s==="night"||s==="blueprint")t=s}catch(e){}d.dataset.theme=t})()`;
