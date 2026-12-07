import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Building2, Plus } from 'lucide-react'
import { AddPageDialog } from '@/components/company/AddPageDialog'
import { useAuth } from '@/context/auth'
import { CompanyDetails } from './CompanyDetails'
import { DeleteCompany } from './DeleteCompany'
import { LinkedInConnection } from './LinkedInConnection'
import { PageMenu } from './PageMenu'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Section } from '@/components/common'
import { useAccount } from '@/context/account'

export function GeneralTab() {
  const { accounts } = useAccount()
  const { isOwner } = useAuth()
  const [adding, setAdding] = useState(false)
  const [params, setParams] = useSearchParams()
  // Back from LinkedIn with several pages to choose from: open the choice for that page
  const [choosing, setChoosing] = useState<number | null>(() => (params.get('linkedin') === 'choose' ? Number(params.get('account')) : null))

  // Back from LinkedIn: say how connecting went, then tidy the address
  useEffect(() => {
    const outcome = params.get('linkedin')
    const problem = params.get('linkedin_error')
    if (!outcome && !problem) return
    if (problem) toast.error(problem)
    else if (outcome === 'connected') toast.success('Connected to LinkedIn. The page’s data is syncing.')
    setParams(
      (p) => {
        for (const k of ['linkedin', 'linkedin_error', 'account']) p.delete(k)
        return p
      },
      { replace: true },
    )
  }, [params, setParams])

  return (
    <div className="space-y-4">
      <CompanyDetails />

      <Section
        icon={Building2}
        title="LinkedIn pages"
        description="Each page is measured against its own history."
        actions={
          isOwner && (
            <Button size="sm" variant="outline" onClick={() => setAdding(true)}>
              <Plus /> Add LinkedIn page
            </Button>
          )
        }
      >
        {accounts.length === 0 ? (
          <p className="text-sm text-muted-foreground">No LinkedIn pages yet.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead className="hidden sm:table-cell">LinkedIn link</TableHead>
                <TableHead className="sm:w-80">LinkedIn data</TableHead>
                {isOwner && <TableHead className="w-10" aria-label="Actions" />}
              </TableRow>
            </TableHeader>
            <TableBody>
              {accounts.map((a) => (
                <TableRow key={a.id}>
                  <TableCell className="font-medium">
                    {a.name} {a.is_test && <Badge variant="outline">test</Badge>}
                  </TableCell>
                  <TableCell className="hidden max-w-64 truncate text-xs sm:table-cell">
                    {a.linkedin_url ? (
                      <a href={a.linkedin_url} target="_blank" rel="noreferrer" className="underline">
                        {a.linkedin_url}
                      </a>
                    ) : (
                      '—'
                    )}
                  </TableCell>
                  <TableCell className="whitespace-normal">
                    <LinkedInConnection account={a} choosing={choosing === a.id} onChoose={(open) => setChoosing(open ? a.id : null)} />
                  </TableCell>
                  {isOwner && (
                    <TableCell className="w-10 text-right">
                      <PageMenu account={a} last={accounts.length === 1} />
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Section>
      {isOwner && <DeleteCompany />}
      {isOwner && <AddPageDialog open={adding} onClose={() => setAdding(false)} />}
    </div>
  )
}
