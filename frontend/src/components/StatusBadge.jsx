const statusClasses = {
  Open: 'open',
  'In Progress': 'in-progress',
  Resolved: 'resolved',
}

export default function StatusBadge({ status }) {
  const tone = statusClasses[status]

  return (
    <span className={`ticket-badge ticket-badge--status dashboard-tone--${tone ?? 'neutral'}`}>
      {tone ? status : 'Unknown'}
    </span>
  )
}
