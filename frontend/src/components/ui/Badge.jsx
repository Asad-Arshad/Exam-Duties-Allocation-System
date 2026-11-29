const statusTones = { Draft: 'warning', Pending: 'warning', Published: 'success', Approved: 'success', Rejected: 'danger', Sent: 'success', Failed: 'danger', Skipped: 'neutral', Admin: 'accent', Faculty: 'info' }

export default function Badge({ tone = 'neutral', children, ...props }) {
  return <span className={`app-badge tone-${tone}`} {...props}>{children}</span>
}

export const StatusBadge = ({ status }) => <Badge tone={statusTones[status] ?? 'neutral'}>{status}</Badge>
