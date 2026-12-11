const priorityClasses = {
  Low: 'resolved',
  Medium: 'in-progress',
  High: 'high',
}

export default function PriorityBadge({ priority }) {
  const tone = priorityClasses[priority]

  return (
    <span className={`ticket-badge dashboard-tone--${tone ?? 'neutral'}`}>
      {tone ? priority : 'Unknown'}
    </span>
  )
}
