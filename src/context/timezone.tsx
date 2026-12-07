import { createContext, useContext, useState, type ReactNode } from 'react'
import { useAuth } from '@/context/auth'
import { setMarket } from '@/lib/market'
import { isoToZonedInput, pad, partsIn, setCompanyZone, shiftSlot, zoneCity } from '@/lib/tz'

export { isoToZonedInput, nowZonedInput, zonedInputToIso, zoneCity } from '@/lib/tz'

/** Which time the person reads the app in: their company's (Settings → General), their device's, or UTC */
export type ZoneChoice = 'company' | 'device' | 'utc'

const STORAGE_KEY = 'timezone.choice'
const deviceZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'

function readStored(): ZoneChoice {
  try {
    const v = localStorage.getItem(STORAGE_KEY)
    if (v === 'company' || v === 'device' || v === 'utc') return v
  } catch {}
  return 'company'
}

interface TzCtx {
  /** The zone times are shown in */
  zone: string
  /** The company's reporting zone: the server's dates, posting slots and "today" use it */
  company: string
  choice: ZoneChoice
  setChoice: (c: ZoneChoice) => void
  choices: { id: ZoneChoice; label: string }[]
  label: string
  dateTime: (iso: string | null | undefined) => string
  time: (iso: string | null | undefined) => string
  weekday: (iso: string | null | undefined) => string
  /** The time in the shown zone, with the company's time beside it when they differ */
  dual: (iso: string | null | undefined) => string
  /** A company-time posting slot ("10 AM-12 PM") in the shown zone, or null when they are the same zone */
  slotInZone: (slot: string) => string | null
}

const Ctx = createContext<TzCtx | null>(null)

export function TimezoneProvider({ children }: { children: ReactNode }) {
  const { me } = useAuth()
  const company = me?.market?.time_zone ?? 'UTC'
  setCompanyZone(company)
  setMarket(me?.market)
  const [choice, setChoiceState] = useState<ZoneChoice>(readStored)
  const setChoice = (c: ZoneChoice) => {
    setChoiceState(c)
    try {
      localStorage.setItem(STORAGE_KEY, c)
    } catch {}
  }
  const zone = choice === 'device' ? deviceZone() : choice === 'utc' ? 'UTC' : company
  const label = zoneCity(zone)
  const companyLabel = zoneCity(company)

  const dateTime = (iso: string | null | undefined) => (iso ? isoToZonedInput(iso, zone).replace('T', ' ') : '—')

  const value: TzCtx = {
    zone,
    company,
    choice,
    setChoice,
    choices: [
      { id: 'company', label: `Company (${companyLabel})` },
      { id: 'device', label: `This device (${zoneCity(deviceZone())})` },
      { id: 'utc', label: 'UTC' },
    ],
    label,
    dateTime,
    time: (iso) => (iso ? dateTime(iso).slice(11) : '—'),
    weekday: (iso) => (iso ? partsIn(new Date(iso).getTime(), zone).weekday : '—'),
    dual: (iso) => {
      if (!iso) return '—'
      if (zone === company) return `${dateTime(iso)} ${label}`
      const c = partsIn(new Date(iso).getTime(), company)
      return `${dateTime(iso)} ${label} (${pad(c.hour)}:${pad(c.minute)} ${companyLabel})`
    },
    slotInZone: (slot) => {
      if (zone === company) return null
      const s = shiftSlot(slot, company, zone)
      return s ? `${s} ${label}` : null
    },
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useTz() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useTz must be used inside TimezoneProvider')
  return ctx
}
