import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <section className="page-card">
      <p>The requested page could not be found.</p>
      <Link to="/">Back to Dashboard</Link>
    </section>
  )
}
