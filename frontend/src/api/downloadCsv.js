import { api } from './client'

export default async function downloadCsv(versionId) {
  const { data } = await api.get(`/rosters/${versionId}/export`, { responseType: 'blob' })
  const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(data), download: `roster-v${versionId}.csv` })
  link.click()
  URL.revokeObjectURL(link.href)
}
