import type { PostFormat } from './api'
import { industries, place } from '@/lib/market'

export const FORMAT_LABELS: Record<PostFormat, string> = {
  image: 'Image',
  carousel: 'Carousel',
  video: 'Video',
  poll: 'Poll',
  newsletter: 'Article',
  text: 'Text',
  untagged: 'Not tagged yet',
}

export const METRIC_LABELS: Record<string, string> = {
  impressions: 'Impressions',
  members_reached: 'Members reached',
  engagements: 'Engagements',
  engagement_rate: 'Engagement rate',
  click_rate: 'Click rate',
  clicks: 'Clicks',
  reactions: 'Reactions',
  comments: 'Comments',
  reposts: 'Reposts',
  video_views: 'Video views',
  poll_votes: 'Poll votes',
  newsletter_views: 'Article / newsletter views',
  newsletter_subscribers: 'Newsletter subscribers',
  followers_gained: 'Followers gained',
  get target_impressions() {
    return `Est. impressions in ${place()}`
  },
  get industry_impressions() {
    return `Est. ${industries().toLowerCase() || 'industry'} impressions`
  },
  decision_maker_impressions: 'Est. decision-maker impressions',
  get target_share() {
    return `Share of viewers in ${place()}`
  },
  get industry_share() {
    return `${industries() || 'Industry'} share of viewers`
  },
  decision_maker_share: 'Decision-maker share',
}

export const DIMENSION_LABELS: Record<string, string> = {
  location: 'Location',
  industry: 'Industry',
  seniority: 'Seniority',
  job_title: 'Job title',
  job_function: 'Job function',
  company_size: 'Company size',
  company: 'Company',
}

export function fmtNumber(v: number | null | undefined, digits = 0): string {
  if (v === null || v === undefined) return '—'
  return v.toLocaleString('en-US', { maximumFractionDigits: digits })
}

export function fmtPct(v: number | null | undefined): string {
  if (v === null || v === undefined) return '—'
  return `${(v * 100).toFixed(1)}%`
}

export function metricLabel(m: string): string {
  return METRIC_LABELS[m] ?? m
}

/** Confidence as a percentage. Measured (share of the account's own posts that back it) or Claude's own estimate;
 * suggestions with neither (best practice, data fixes) show no number rather than an invented one. */
export const MEASURED_TIP = 'Measured on your own posts: the share of the posts this rests on that back it.'
export const CLAUDE_TIP = 'Claude’s own estimate, from the evidence it was given. Not a measurement.'
