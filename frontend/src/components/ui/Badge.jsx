const statusTones = { Draft: 'warning', Pending: 'warning', Published: 'success', Approved: 'success', Rejected: 'danger', Admin: 'accent', Faculty: 'info' }

export default function Badge({ tone = 'neutral', children, ...props }) {
  return <span className={`app-badge tone-${tone}`} {...props}>{children}</span>
}

export const StatusBadge = ({ status }) => <Badge tone={statusTones[status] ?? 'neutral'}>{status}</Badge>
