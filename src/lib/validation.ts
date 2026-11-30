/** Checks shown on screen before anything is sent. The server applies the same rules (core/schemas/fields.py) and has
 * the final word; it also checks that the email's domain can receive mail. */

/** One @, a local part without leading, trailing or double dots, and a real domain ending in a 2+ letter TLD */
const EMAIL = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i

export const isEmail = (v: string) => EMAIL.test(v.trim())

/** Letters (any alphabet), with spaces, hyphens, apostrophes and dots between them: Anne-Marie, O'Brien, J. R. */
const NAME = /^\p{L}[\p{L} .'’-]*$/u

export const isName = (v: string) => NAME.test(v.trim().replace(/\s+/g, ' '))
