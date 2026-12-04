/** LinkedIn company page links: the app keeps https://www.linkedin.com/company/<name>/ */
export const LINKEDIN_PAGE_LINK = /linkedin\.com\/company\/([^/?#\s]+)/i

/** The page name from a LinkedIn company link: "https://www.linkedin.com/company/your-company/?x=1",
 * "linkedin.com/company/your-company" or "your-company/" -> "your-company" */
export function linkedInPageName(v: string): string {
  const m = v.match(LINKEDIN_PAGE_LINK)
  return (m ? m[1] : v).trim().replace(/[?#].*$/, '').replace(/^\/+|\/+$/g, '')
}

/** The full link to save for a typed page name ("" -> null); false when the name can't be a LinkedIn page name */
export function linkedInPageUrl(v: string): string | null | false {
  const name = linkedInPageName(v)
  if (!name) return null
  return /^[A-Za-z0-9\-_%.]+$/.test(name) ? `https://www.linkedin.com/company/${name}/` : false
}
