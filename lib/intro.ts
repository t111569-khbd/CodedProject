/** The cookie that keeps the opening frame away. It is a cookie so the server knows before the page is drawn. */
export const NO_INTRO = "no-intro";

/** Remembers the choice in this browser for a year. */
export function setNoIntro(off: boolean) {
  document.cookie = `${NO_INTRO}=1; path=/; max-age=${off ? 31536000 : 0}; samesite=lax`;
}
