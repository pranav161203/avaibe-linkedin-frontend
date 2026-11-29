import { PASSWORD_RULES } from './PasswordInput'

/** While typing a password: the rules it doesn't meet yet, in red. Nothing once they are all met (or before typing). */
export function PasswordChecklist({ password }: { password: string }) {
  const unmet = password ? PASSWORD_RULES.filter((r) => !r.ok(password)) : []
  if (unmet.length === 0) return null
  return (
    <ul className="mt-1.5 space-y-0.5 text-xs text-bad-fg">
      {unmet.map((r) => (
        <li key={r.text}>{r.text}</li>
      ))}
    </ul>
  )
}
