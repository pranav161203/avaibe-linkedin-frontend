import { useState, type InputHTMLAttributes } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

/** A password box with a show/hide button. */
export function PasswordInput(props: Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>) {
  const [show, setShow] = useState(false)
  return (
    <div className="relative">
      <Input {...props} type={show ? 'text' : 'password'} className={cn('pr-10', props.className)} />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        className="absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:text-foreground"
        aria-label={show ? 'Hide password' : 'Show password'}
      >
        {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  )
}

/** The server's rules, so people see them before submitting: at least 8 characters with a letter and a number. The
 * server also refuses passwords too like the person's name or email, and has the final word. */
export const PASSWORD_RULES = [
  { text: 'Must be at least 8 characters', ok: (pw: string) => pw.length >= 8 },
  { text: 'Must include both letters and numbers', ok: (pw: string) => /\p{L}/u.test(pw) && /\d/.test(pw) },
]

export const PASSWORD_HINT = 'Must be at least 8 characters and include both letters and numbers.'

export function passwordProblem(pw: string): string | null {
  if (!pw) return 'Enter a password.'
  if (pw.length < 8) return 'Password must be at least 8 characters.'
  if (!PASSWORD_RULES[1].ok(pw)) return 'Password must include both letters and numbers.'
  if (pw.length > 128) return 'Password must be 128 characters or fewer.'
  return null
}
