import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Pencil, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { Link, useNavigate, useParams } from 'react-router-dom'
import PriorityBadge from '../components/PriorityBadge.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import { deleteTicket, getTicketById } from '../services/ticketService.js'
import './TicketDetails.css'

const objectIdFormat = /^[a-f\d]{24}$/i
const dateFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
})

function TicketDate({ value }) {
  if (typeof value !== 'string' || !value.trim()) return 'Unavailable'

  const date = new Date(value)
  if (!Number.isFinite(date.getTime())) return 'Unavailable'

  return <time dateTime={date.toISOString()}>{dateFormatter.format(date)}</time>
}

function TicketInfo({ ticket, id, deleting, onDelete }) {
  return (
    <section className="ticket-details-card" aria-labelledby="ticket-title">
      <div className="ticket-details-heading">
        <div>
          <h2 id="ticket-title">{ticket.title}</h2>
          <div className="ticket-details-badges">
            <StatusBadge status={ticket.status} />
            <PriorityBadge priority={ticket.priority} />
          </div>
        </div>
        <div className="ticket-details-actions">
          <Link className="ticket-details-button ticket-details-button--primary" to={'/tickets/' + encodeURIComponent(id) + '/edit'}>
            <Pencil size={16} aria-hidden="true" /> Edit Ticket
          </Link>
          <button className="ticket-details-button ticket-details-button--danger" type="button" disabled={deleting} onClick={onDelete}>
            <Trash2 size={16} aria-hidden="true" /> {deleting ? 'Deleting Ticket…' : 'Delete Ticket'}
          </button>
        </div>
      </div>
      <div className="ticket-details-description">
        <h3>Description</h3>
        <p>{ticket.description}</p>
      </div>
      <dl className="ticket-details-metadata">
        <div><dt>Ticket ID</dt><dd>{ticket._id}</dd></div>
        <div><dt>Category</dt><dd>{ticket.category}</dd></div>
        <div><dt>Reported by</dt><dd>{ticket.reportedBy}</dd></div>
        <div><dt>Email</dt><dd>{ticket.email}</dd></div>
        <div><dt>Created date</dt><dd><TicketDate value={ticket.createdAt} /></dd></div>
        <div><dt>Last updated date</dt><dd><TicketDate value={ticket.updatedAt} /></dd></div>
      </dl>
    </section>
  )
}

function TicketRecord({ id }) {
  const navigate = useNavigate()
  const [request, setRequest] = useState({ attempt: 0, status: 'loading' })
  const [deleting, setDeleting] = useState(false)
  const deletionPending = useRef(false)
  const mounted = useRef(false)
  const { attempt, status, ticket } = request

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  useEffect(() => {
    let active = true

    async function loadTicket() {
      try {
        const result = await getTicketById(id)
        if (!result || typeof result !== 'object' || Array.isArray(result)) {
          throw new Error('Unexpected ticket response')
        }
        if (active) setRequest({ attempt, status: 'success', ticket: result })
      } catch (error) {
        if (!active) return

        const httpStatus = error.response?.status
        if (httpStatus === 404) {
          setRequest({ attempt, status: 'not-found' })
        } else if (httpStatus === 400) {
          setRequest({ attempt, status: 'invalid' })
        } else {
          setRequest({ attempt, status: 'error' })
        }
      }
    }

    loadTicket()
    return () => {
      active = false
    }
  }, [id, attempt])

  async function handleDelete() {
    if (deletionPending.current) return
    if (!window.confirm('Delete "' + ticket.title + '"? This action cannot be undone.')) return

    deletionPending.current = true
    setDeleting(true)

    try {
      await deleteTicket(id)
      if (mounted.current) {
        toast.success('Ticket deleted.')
        navigate('/tickets', { replace: true })
      }
    } catch {
      if (mounted.current) toast.error('Could not delete the ticket. Try again.')
    } finally {
      deletionPending.current = false
      if (mounted.current) setDeleting(false)
    }
  }

  if (status === 'loading') {
    return <p className="ticket-details-card" role="status">Loading ticket…</p>
  }

  if (status === 'not-found') {
    return (
      <section className="ticket-details-card" aria-labelledby="ticket-not-found">
        <h2 id="ticket-not-found">Ticket Not Found</h2>
        <p>This ticket may have been deleted or the link may be incorrect.</p>
      </section>
    )
  }

  if (status === 'invalid') return <InvalidTicket />

  if (status === 'error') {
    return (
      <section className="ticket-details-card ticket-details-feedback">
        <p role="alert">Couldn’t load the ticket. Try again to refresh its details.</p>
        <button
          className="ticket-details-button"
          type="button"
          onClick={() => setRequest((current) => ({ attempt: current.attempt + 1, status: 'loading' }))}
        >
          Retry
        </button>
      </section>
    )
  }

  return <TicketInfo ticket={ticket} id={id} deleting={deleting} onDelete={handleDelete} />
}

function InvalidTicket() {
  return (
    <section className="ticket-details-card" aria-labelledby="invalid-ticket-id">
      <h2 id="invalid-ticket-id">Invalid Ticket ID</h2>
      <p>Return to All Tickets to open a valid ticket.</p>
    </section>
  )
}

export default function TicketDetails() {
  const { id } = useParams()

  return (
    <div className="ticket-details-page">
      <Link className="ticket-details-back" to="/tickets">
        <ArrowLeft size={17} aria-hidden="true" /> Back to All Tickets
      </Link>
      {objectIdFormat.test(id ?? '') ? <TicketRecord key={id} id={id} /> : <InvalidTicket />}
    </div>
  )
}
