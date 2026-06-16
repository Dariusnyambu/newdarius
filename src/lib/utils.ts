import { clsx, type ClassValue } from 'clsx'

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}

export function today(): string {
  return new Date().toISOString().split('T')[0]
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-KE', {
    weekday: 'short', month: 'short', day: 'numeric'
  })
}

export function formatCurrency(amount: number): string {
  return `KES ${amount.toLocaleString('en-KE')}`
}

export function uid(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}

export function getDayStreak(entries: { date: string; clean?: boolean; [key: string]: unknown }[], key = 'clean'): number {
  if (!entries.length) return 0
  const sorted = [...entries].sort((a, b) => b.date.localeCompare(a.date))
  let streak = 0
  let cursor = new Date()
  for (const entry of sorted) {
    const entryDate = new Date(entry.date)
    const diff = Math.round((cursor.getTime() - entryDate.getTime()) / 86400000)
    if (diff > 1) break
    if (entry[key]) { streak++; cursor = entryDate }
    else break
  }
  return streak
}

export function getTodayScore(habits: { work: boolean; gym: boolean; prayer: boolean; reading: boolean; noWeed: boolean }): number {
  const vals = [habits.work, habits.gym, habits.prayer, habits.reading, habits.noWeed]
  return Math.round((vals.filter(Boolean).length / vals.length) * 100)
}

export function getGreeting(): string {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

export const TRIGGERS = [
  'Idle time', 'Late night', 'Stress', 'After eating',
  'Boredom', 'Social pressure', 'Anxiety', 'Celebration'
]
