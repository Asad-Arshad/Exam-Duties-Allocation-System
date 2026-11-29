// Client-side hints that mirror the server's StrongPassword rule; the server still decides.
export const requirements = [
  { id: 'length', label: 'At least 10 characters', test: (p) => p.length >= 10 },
  { id: 'letter', label: 'At least one letter', test: (p) => /\p{L}/u.test(p) },
  { id: 'digit', label: 'At least one number', test: (p) => /\d/.test(p) },
]

export const meetsRequirements = (p) => requirements.every((r) => r.test(p))

const LEVELS = ['', 'Weak', 'Fair', 'Good', 'Strong']

// 0 for empty, otherwise 1-4 from length, mixed case, digits and symbols.
export function strength(p) {
  if (!p) return { score: 0, label: '' }
  const points = [p.length >= 10, p.length >= 14, /[a-z]/.test(p) && /[A-Z]/.test(p), /\d/.test(p), /[^A-Za-z0-9]/.test(p)].filter(Boolean).length
  const score = meetsRequirements(p) ? Math.min(4, Math.max(2, points - 1)) : 1
  return { score, label: LEVELS[score] }
}
