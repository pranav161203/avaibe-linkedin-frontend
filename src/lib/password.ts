/** Longest password accepted; the server has the same limit (core/constants/people.py) */
const PASSWORD_MAX_LENGTH = 64

/** The server's rules, so people see them before submitting: at least 8 characters with a letter and a number. The
 * server also refuses passwords too like the person's name or email, and has the final word. */
export const PASSWORD_RULES = [
  { text: 'Must be at least 8 characters', ok: (pw: string) => pw.length >= 8 },
  { text: 'Must include both letters and numbers', ok: (pw: string) => /\p{L}/u.test(pw) && /\d/.test(pw) },
]

/** The first rule the password breaks, as the message to show; null when it meets them all */
export function passwordProblem(pw: string): string | null {
  if (!pw) return 'Enter a password.'
  if (pw.length < 8) return 'Password must be at least 8 characters.'
  if (!PASSWORD_RULES[1].ok(pw)) return 'Password must include both letters and numbers.'
  if (pw.length > PASSWORD_MAX_LENGTH) return `Password must be ${PASSWORD_MAX_LENGTH} characters or fewer.`
  return null
}
