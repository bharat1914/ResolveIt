import { useEffect, useState } from 'react'
import { AlertCircle, ArrowRight, CircleCheck, Clock3, Plus, Ticket } from 'lucide-react'
import { Link } from 'react-router-dom'
import PriorityBadge from '../components/PriorityBadge.jsx'
import StatCard from '../components/StatCard.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import { getAllTickets } from '../services/ticketService.js'
import './Dashboard.css'

const statuses = [
  { status: 'Open', label: 'Open Tickets', tone: 'open', icon: AlertCircle },
  { status: 'In Progress', label: 'In Progress', tone: 'in-progress', icon: Clock3 },
  { status: 'Resolved', label: 'Resolved Tickets', tone: 'resolved', icon: CircleCheck },
]
const dateFormatter = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' })

function RecentTickets({ tickets }) {
  return (
    <section className="dashboard-panel" aria-labelledby="recent-tickets-title">
      <div className="dashboard-panel__heading">
        <h2 id="recent-tickets-title">Recent Tickets</h2>
        <Link className="dashboard-text-link" to="/tickets">
          View All Tickets <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
      {tickets.length === 0 ? (
        <div className="dashboard-empty">
          <Ticket size={24} aria-hidden="true" />
          <p>No tickets yet.</p>
          <Link to="/tickets/new">Create the first ticket</Link>
        </div>
      ) : (
        <ul className="dashboard-ticket-list">
          {tickets.map((ticket) => (
            <li key={ticket._id}>
              <Link className="dashboard-ticket-title" to={`/tickets/${encodeURIComponent(ticket._id)}`}>
                {ticket.title}
              </Link>
              <dl className="dashboard-ticket-meta">
                <div><dt>Reported By</dt><dd>{ticket.reportedBy}</dd></div>
                <div><dt>Category</dt><dd>{ticket.category}</dd></div>
                <div><dt>Priority</dt><dd><PriorityBadge priority={ticket.priority} /></dd></div>
                <div><dt>Status</dt><dd><StatusBadge status={ticket.status} /></dd></div>
                <div>
                  <dt>Created</dt>
                  <dd><time dateTime={ticket.createdAt}>{dateFormatter.format(new Date(ticket.createdAt))}</time></dd>
                </div>
              </dl>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function DashboardSummary({ tickets }) {
  const counts = Object.fromEntries(statuses.map(({ status }) => [status, 0]))

  for (const { status } of tickets) {
    if (Object.hasOwn(counts, status)) counts[status] += 1
  }

  // The API returns tickets newest first.
  const recentTickets = tickets.slice(0, 5)

  return (
    <>
      <dl className="dashboard-stats" aria-label="Ticket statistics">
        <StatCard label="Total Tickets" value={tickets.length} icon={Ticket} />
        {statuses.map(({ status, label, tone, icon }) => (
          <StatCard key={status} label={label} value={counts[status]} icon={icon} tone={tone} />
        ))}
      </dl>
      <section className="dashboard-panel" aria-labelledby="ticket-overview-title">
        <div className="dashboard-panel__heading">
          <h2 id="ticket-overview-title">Ticket Overview</h2>
        </div>
        <div className="dashboard-distribution">
          {statuses.map(({ status, tone }) => (
            <div key={status} className={`dashboard-distribution__item dashboard-tone--${tone}`}>
              <div className="dashboard-distribution__label">
                <label htmlFor={`tickets-${tone}`}>{status}</label>
                <span>{counts[status].toLocaleString()}</span>
              </div>
              <progress id={`tickets-${tone}`} value={counts[status]} max={tickets.length || 1} />
            </div>
          ))}
        </div>
      </section>
      <RecentTickets tickets={recentTickets} />
    </>
  )
}

export default function Dashboard() {
  const [request, setRequest] = useState({ attempt: 0, status: 'loading' })
  const { attempt, status, tickets } = request

  useEffect(() => {
    let active = true

    async function loadTickets() {
      try {
        const result = await getAllTickets()
        if (!Array.isArray(result)) throw new Error('Unexpected ticket response')
        if (active) setRequest({ attempt, status: 'success', tickets: result })
      } catch {
        if (active) setRequest({ attempt, status: 'error' })
      }
    }

    loadTickets()

    return () => {
      active = false
    }
  }, [attempt])

  function retry() {
    setRequest((current) => ({ attempt: current.attempt + 1, status: 'loading' }))
  }

  return (
    <div className="dashboard">
      <div className="dashboard-heading">
        <p>Track incoming requests and resolution progress.</p>
        <Link className="dashboard-button dashboard-button--primary" to="/tickets/new">
          <Plus size={18} aria-hidden="true" /> New Ticket
        </Link>
      </div>
      {status === 'loading' && (
        <div className="dashboard-panel dashboard-feedback" role="status">Loading tickets…</div>
      )}
      {status === 'error' && (
        <div className="dashboard-panel dashboard-feedback">
          <p role="alert">Couldn’t load tickets. Try again to refresh the dashboard.</p>
          <button className="dashboard-button" type="button" onClick={retry}>Retry</button>
        </div>
      )}
      {status === 'success' && <DashboardSummary tickets={tickets} />}
    </div>
  )
}
