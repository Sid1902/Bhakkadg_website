// Shared by the root layout (server) and the launch client components.
// Plain module (no "use client") so the layout can build the pre-paint script on the server.

export const REVEAL_FLAG = "bhk_reveal";
export const INTRO_SEEN_KEY = "bhk_intro_seen";
/** After launch, first-time visitors get the 10-second intro for this long (24 hours from launch). */
export const INTRO_WINDOW_MS = 24 * 60 * 60 * 1000;
export const REVEAL_EVENT = "bhk:reveal";

/**
 * Runs right after the premiere countdown hands over to the site: curtains open and a
 * "We're live!" toast appears. Does nothing on normal visits.
 *
 * coverScript() runs before the page paints, so the site doesn't flash before the curtain/intro:
 *  - just came from the countdown → cover for the curtain (and never show the intro to them)
 *  - first visit within INTRO_WINDOW_MS after launch → cover for the 10-second intro (LaunchIntro)
 */
export function coverScript(launchAt: number | null): string {
  return `try{var d=document.documentElement,v=sessionStorage.getItem("${REVEAL_FLAG}");if(v){d.classList.add("bhk-reveal");window.__bhkReveal=v;if(v==="1")localStorage.setItem("${INTRO_SEEN_KEY}","1")}else{var t=Date.now(),L=${launchAt ?? 0};if(L&&t>=L&&t<L+${INTRO_WINDOW_MS}&&!localStorage.getItem("${INTRO_SEEN_KEY}")&&location.pathname.indexOf("/premiere")!==0){d.classList.add("bhk-intro");window.__bhkIntro=1}}}catch(e){}`;
}

