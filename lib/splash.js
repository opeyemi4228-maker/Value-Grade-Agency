// Shared by the splash component (client) and the root layout (server).
export const SPLASH_KEY = "vga_splash_seen";

// Runs before first paint: on later pages of a visit, hide the splash before it can flash.
export const splashScript = `try{if(sessionStorage.getItem("${SPLASH_KEY}")==="1")document.documentElement.classList.add("vga-splash-seen")}catch(e){}`;
