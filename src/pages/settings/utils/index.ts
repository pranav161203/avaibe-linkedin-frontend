
export const toText = (list: string[]) => list.join('\n')

export const toList = (text: string) => text.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean)

/** Every time zone the browser knows, plus UTC */
export function timeZones(): string[] {
  const zones = Intl.supportedValuesOf('timeZone')
  return zones.includes('UTC') ? zones : ['UTC', ...zones]
}
