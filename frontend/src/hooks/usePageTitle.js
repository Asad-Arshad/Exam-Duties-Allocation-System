import { useEffect } from 'react'

export default function usePageTitle(title) {
  useEffect(() => { document.title = title ? `${title} · EDAS` : 'EDAS - Exam Duties Allocation' }, [title])
}
