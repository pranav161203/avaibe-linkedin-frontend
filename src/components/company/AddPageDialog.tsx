import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { useAccount } from '@/context/account'
import { Field, FormError } from '@/components/FormField'
import { LinkedInPageInput } from '@/components/LinkedInPageInput'
import { linkedInPageUrl } from '@/lib/linkedin'
import { useCreateAccount } from '@/pages/settings/queries'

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
    const url = linkedInPageUrl(link)
    if (url === null) next.link = 'Enter the page’s LinkedIn link.'
    else if (url === false) next.link = 'Enter the name from the LinkedIn link, for example avaibe.'
    setErrors(next)
    if (Object.keys(next).length || !url) return
    create.mutate(
      { name: name.trim(), kind: 'company', linkedin_url: url, is_test: false },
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
              placeholder="e.g. Your company"
              className="h-11 bg-card"
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                setErrors((x) => ({ ...x, name: undefined }))
              }}
            />
          </Field>

          <Field label="LinkedIn link" htmlFor="page_link" error={errors.link}>
            <LinkedInPageInput
              id="page_link"
              value={link}
              invalid={!!errors.link}
              onChange={(v) => {
                setLink(v)
                setErrors((x) => ({ ...x, link: undefined }))
              }}
            />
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
