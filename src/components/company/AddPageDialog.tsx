import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { useAccount } from '@/context/account'
import { cn } from '@/lib/utils'
import { Field, FormError } from '@/pages/auth/components/AuthShell'
import { useCreateAccount } from '@/pages/settings/queries'

const LINK = /linkedin\.com\/company\/([^/?#\s]+)/i

/** "https://www.linkedin.com/company/avaibe/?x" or "avaibe/" -> "avaibe" */
function handle(v: string) {
  const m = v.match(LINK)
  return (m ? m[1] : v).trim().replace(/[?#].*$/, '').replace(/^\/+|\/+$/g, '')
}

/** Add a LinkedIn company page to track (company owner only; the server checks too). */
export function AddPageDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const create = useCreateAccount()
  const { setAccountId } = useAccount()
  const [name, setName] = useState('')
  const [link, setLink] = useState('')
  const [errors, setErrors] = useState<{ name?: string; link?: string }>({})
  const [serverError, setServerError] = useState<string | null>(null)

  const reset = () => {
    setName('')
    setLink('')
    setErrors({})
    setServerError(null)
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const next: typeof errors = {}
    if (!name.trim()) next.name = 'Enter the page name.'
    const h = handle(link)
    if (h && !/^[A-Za-z0-9\-_%.]+$/.test(h)) next.link = 'Enter the name from the LinkedIn link, for example avaibe.'
    setErrors(next)
    if (Object.keys(next).length) return
    create.mutate(
      { name: name.trim(), kind: 'company', linkedin_url: h ? `https://www.linkedin.com/company/${h}/` : null, is_test: false },
      {
        onSuccess: (acc) => {
          setAccountId(acc.id)
          toast.success(`${acc.name} added`)
          reset()
          onClose()
        },
        onError: (err) => setServerError(err.message),
      },
    )
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o) {
          reset()
          onClose()
        }
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add a LinkedIn page</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} noValidate className="space-y-5">
          <Field label="Page name" htmlFor="page_name" error={errors.name}>
            <Input
              id="page_name"
              autoFocus
              aria-invalid={!!errors.name}
              placeholder="e.g. AVAIBE"
              className="h-11 bg-card"
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                setErrors((x) => ({ ...x, name: undefined }))
              }}
            />
          </Field>

          <Field label="LinkedIn link" htmlFor="page_link" aside={<span className="text-xs text-muted-foreground">Optional</span>} error={errors.link}>
            <div
              className={cn(
                'flex h-11 min-w-0 items-center rounded-full border border-input bg-card pl-4 transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50',
                errors.link && 'border-destructive ring-3 ring-destructive/20',
              )}
            >
              <span className="shrink-0 text-sm text-muted-foreground select-none">linkedin.com/company/</span>
              <input
                id="page_link"
                autoComplete="off"
                spellCheck={false}
                placeholder="your-company"
                aria-invalid={!!errors.link}
                className="h-full min-w-0 flex-1 rounded-r-full bg-transparent pr-4 text-sm outline-none placeholder:text-muted-foreground"
                value={link}
                onChange={(e) => {
                  // A pasted (or fully typed) link keeps only the name; anything else is kept as typed until saving
                  setLink(LINK.test(e.target.value) ? handle(e.target.value) : e.target.value)
                  setErrors((x) => ({ ...x, link: undefined }))
                }}
              />
            </div>
          </Field>

          {serverError && <FormError>{serverError}</FormError>}
          <Button type="submit" className="h-11 w-full text-[15px]" disabled={create.isPending}>
            {create.isPending && <Loader2 className="animate-spin" />} Add page
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
