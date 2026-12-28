/** How to reach Nick: used by the Contact panel and the footer */
export const EMAIL = 'nicholas.nv.le@gmail.com'
/** A full https:// address; leave null until there's one to show */
export const LINKEDIN: string | null = null

/** Opens the About or Contact panel from anywhere */
export const openPanel = (which: 'about' | 'contact') =>
  window.dispatchEvent(new CustomEvent('site:panel', { detail: which }))
