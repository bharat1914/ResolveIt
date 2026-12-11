export default function StatCard({ label, value, icon: Icon, tone = 'total' }) {
  return (
    <div className="dashboard-stat">
      <dt>{label}</dt>
      <dd>{value.toLocaleString()}</dd>
      <span className={`dashboard-stat__icon dashboard-tone--${tone}`}>
        <Icon size={21} aria-hidden="true" />
      </span>
    </div>
  )
}
