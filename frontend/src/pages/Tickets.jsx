import { useEffect, useRef, useState } from 'react'
import { Eye, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import PriorityBadge from '../components/PriorityBadge.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import { deleteTicket, getAllTickets } from '../services/ticketService.js'
import './Tickets.css'

const filterOptions = [
  { field: 'status', label: 'Status', options: ['Open', 'In Progress', 'Resolved'] },
  { field: 'priority', label: 'Priority', options: ['Low', 'Medium', 'High'] },
  { field: 'category', label: 'Category', options: ['Hardware', 'Software', 'Network', 'Access', 'Security', 'Other'] },
]
const initialFilters = { search: '', status: '', priority: '', category: '' }
const dateFormatter = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' })

function TicketTable({ tickets, deletingId, onDelete }) {
  return (
    <div className="tickets-table-scroll" role="region" aria-label="Ticket results table" tabIndex={0}>
      <table className="tickets-table">
        <thead>
          <tr>
            <th scope="col">Ticket title</th>
            <th scope="col">Reported by</th>
            <th scope="col">Category</th>
            <th scope="col">Priority</th>
            <th scope="col">Status</th>
            <th scope="col">Created date</th>
            <th scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((ticket) => {
            const path = `/tickets/${encodeURIComponent(ticket._id)}`
            const deleting = deletingId === ticket._id

            return (
              <tr key={ticket._id}>
                <th scope="row">{ticket.title}</th>
                <td>{ticket.reportedBy}</td>
                <td>{ticket.category}</td>
                <td><PriorityBadge priority={ticket.priority} /></td>
                <td><StatusBadge status={ticket.status} /></td>
                <td><time dateTime={ticket.createdAt}>{dateFormatter.format(new Date(ticket.createdAt))}</time></td>
                <td>
                  <div className="tickets-actions">
                    <Link className="tickets-action" to={path} aria-label={`View ticket: ${ticket.title}`}>
                      <Eye size={15} aria-hidden="true" /> View
                    </Link>
                    <Link className="tickets-action" to={`${path}/edit`} aria-label={`Edit ticket: ${ticket.title}`}>
                      <Pencil size={15} aria-hidden="true" /> Edit
                    </Link>
                    <button
                      className="tickets-action tickets-action--danger"
                      type="button"
                      aria-label={`${deleting ? 'Deleting' : 'Delete'} ticket: ${ticket.title}`}
                      disabled={deletingId !== null}
                      onClick={() => onDelete(ticket)}
                    >
                      <Trash2 size={15} aria-hidden="true" /> {deleting ? 'Deleting…' : 'Delete'}
                    </button>
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export default function Tickets() {
  const [filters, setFilters] = useState(initialFilters)
  const [request, setRequest] = useState({ attempt: 0, status: 'loading', tickets: [] })
  const [deletingId, setDeletingId] = useState(null)
  const mounted = useRef(false)
  const deletionPending = useRef(false)
  const { attempt, status, tickets } = request

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  useEffect(() => {
    let active = true

    async function loadTickets() {
      try {
        const result = await getAllTickets()
        if (!Array.isArray(result)) throw new Error('Unexpected ticket response')
        if (active) setRequest({ attempt, status: 'success', tickets: result })
      } catch {
        if (active) setRequest({ attempt, status: 'error', tickets: [] })
      }
    }

    loadTickets()
    return () => {
      active = false
    }
  }, [attempt])

  const search = filters.search.trim().toLowerCase()
  const matching = tickets.filter((ticket) => (
    (ticket.title.toLowerCase().includes(search) || ticket.reportedBy.toLowerCase().includes(search)) &&
    filterOptions.every(({ field }) => !filters[field] || ticket[field] === filters[field])
  ))

  function updateFilter(field, value) {
    setFilters((current) => ({ ...current, [field]: value }))
  }

  function retry() {
    setRequest((current) => ({ attempt: current.attempt + 1, status: 'loading', tickets: [] }))
  }

  async function handleDelete(ticket) {
    if (deletionPending.current) return
    if (!window.confirm(`Delete “${ticket.title}”? This action cannot be undone.`)) return

    deletionPending.current = true
    setDeletingId(ticket._id)

    try {
      await deleteTicket(ticket._id)
      if (mounted.current) {
        setRequest((current) => ({
          ...current,
          tickets: current.tickets.filter(({ _id }) => _id !== ticket._id),
        }))
        toast.success('Ticket deleted.')
      }
    } catch {
      if (mounted.current) toast.error('Could not delete the ticket. Try again.')
    } finally {
      deletionPending.current = false
      if (mounted.current) setDeletingId(null)
    }
  }

  return (
    <div className="tickets-page">
      <div className="tickets-page__heading">
        <p>Search, filter, and manage helpdesk tickets.</p>
        <Link className="tickets-button tickets-button--primary" to="/tickets/new">
          <Plus size={18} aria-hidden="true" /> New Ticket
        </Link>
      </div>

      {status === 'loading' && <p className="tickets-panel tickets-feedback" role="status">Loading tickets…</p>}

      {status === 'error' && (
        <div className="tickets-panel tickets-feedback">
          <p role="alert">Couldn’t load tickets. Try again to refresh the list.</p>
          <button className="tickets-button" type="button" onClick={retry}>Retry</button>
        </div>
      )}

      {status === 'success' && (
        <section className="tickets-panel" aria-labelledby="ticket-list-heading">
          <h2 id="ticket-list-heading">Ticket List</h2>
          {tickets.length > 0 && (
            <div className="tickets-filters" role="group" aria-label="Ticket filters">
              <label className="tickets-search">
                <span>Search tickets</span>
                <span className="tickets-search__input">
                  <Search size={17} aria-hidden="true" />
                  <input
                    type="search"
                    placeholder="Title or reporter"
                    value={filters.search}
                    onChange={(event) => updateFilter('search', event.target.value)}
                  />
                </span>
              </label>
              {filterOptions.map(({ field, label, options }) => (
                <label key={field}>
                  <span>{label}</span>
                  <select value={filters[field]} onChange={(event) => updateFilter(field, event.target.value)}>
                    <option value="">All {label.toLowerCase()}</option>
                    {options.map((option) => <option key={option}>{option}</option>)}
                  </select>
                </label>
              ))}
              <button className="tickets-button" type="button" onClick={() => setFilters(initialFilters)}>
                Reset Filters
              </button>
            </div>
          )}
          <p className="tickets-count" role="status">
            {matching.length.toLocaleString()} of {tickets.length.toLocaleString()} tickets
          </p>
          {tickets.length === 0 ? (
            <p className="tickets-empty">No tickets yet. Use New Ticket to create the first one.</p>
          ) : matching.length === 0 ? (
            <p className="tickets-empty">No tickets match your search and filters.</p>
          ) : (
            <TicketTable tickets={matching} deletingId={deletingId} onDelete={handleDelete} />
          )}
        </section>
      )}
    </div>
  )
}
