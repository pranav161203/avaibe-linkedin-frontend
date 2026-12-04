import { useState } from 'react'
import { Building2, Plus } from 'lucide-react'
import { AddPageDialog } from '@/components/company/AddPageDialog'
import { useAuth } from '@/context/auth'
import { CompanyDetails } from './CompanyDetails'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Section } from '@/components/common'
import { useAccount } from '@/context/account'

export function GeneralTab() {
  const { accounts } = useAccount()
  const { isOwner } = useAuth()
  const [adding, setAdding] = useState(false)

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
                <TableHead>LinkedIn link</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {accounts.map((a) => (
                <TableRow key={a.id}>
                  <TableCell className="font-medium">
                    {a.name} {a.is_test && <Badge variant="outline">test</Badge>}
                  </TableCell>
                  <TableCell className="max-w-64 truncate text-xs">
                    {a.linkedin_url ? (
                      <a href={a.linkedin_url} target="_blank" rel="noreferrer" className="underline">
                        {a.linkedin_url}
                      </a>
                    ) : (
                      '—'
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Section>
      {isOwner && <AddPageDialog open={adding} onClose={() => setAdding(false)} />}
    </div>
  )
}
