import ErrorState from './ErrorState'
import { SkeletonList } from './Skeleton'

// Renders the loading skeleton, the error with Retry, the empty state, or the content for one useGet result.
export default function Async({ state, skeleton = <SkeletonList />, empty, children }) {
  const { data, error, reload } = state
  if (error) return <ErrorState message={error} onRetry={reload} />
  if (!data) return skeleton
  if (empty && Array.isArray(data) && data.length === 0) return empty
  return children(data)
}
