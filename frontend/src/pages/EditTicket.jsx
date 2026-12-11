import { useEffect, useRef, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import toast from 'react-hot-toast'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getTicketById, updateTicket } from '../services/ticketService.js'
import './CreateTicket.css'
import './EditTicket.css'

const objectIdFormat = /^[a-f\d]{24}$/i
const emailFormat = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const fields = [
  { name: 'title', label: 'Title' },
  { name: 'category', label: 'Category', options: ['Hardware', 'Software', 'Network', 'Access', 'Security', 'Other'] },
  { name: 'description', label: 'Description', multiline: true },
  { name: 'reportedBy', label: 'Reported by', autoComplete: 'name' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  { name: 'priority', label: 'Priority', options: ['Low', 'Medium', 'High'] },
  { name: 'status', label: 'Status', options: ['Open', 'In Progress', 'Resolved'] },
]

function getInitialValues(ticket) {
  return Object.fromEntries(fields.map(({ name, options }) => {
    const value = typeof ticket[name] === 'string' ? ticket[name] : ''
    return [name, options && !options.includes(value) ? '' : value]
  }))
}

function validate(values) {
  const errors = {}

  for (const { name, label, options } of fields) {
    if (!values[name]) {
      errors[name] = label + ' is required.'
    } else if (options && !options.includes(values[name])) {
      errors[name] = 'Select a valid ' + label.toLowerCase() + '.'
    } else if (name === 'email' && !emailFormat.test(values.email)) {
      errors.email = 'Enter a valid email address.'
    }
  }

  return errors
}

function getServerFieldErrors(error) {
  const { status, data } = error.response ?? {}
  const details = data?.details

  if (status !== 400 || !details || typeof details !== 'object' || Array.isArray(details)) return {}

  const errors = {}
  for (const { name, label } of fields) {
    if (!Object.hasOwn(details, name) || typeof details[name] !== 'string') continue

    if (details[name] === name + ' is required.') {
      errors[name] = label + ' is required.'
    } else {
      errors[name] = name === 'email' ? 'Enter a valid email address.' : 'Check the ' + label.toLowerCase() + '.'
    }
  }

  return errors
}

function EditField({ field, value, error, onChange }) {
  const { name, label, options, multiline, type = 'text', autoComplete } = field
  const id = 'edit-ticket-' + name
  const props = {
    id,
    name,
    value,
    required: true,
    onChange: (event) => onChange(name, event.target.value),
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? id + '-error' : undefined,
  }

  return (
    <div className={multiline ? 'create-ticket-field create-ticket-field--full' : 'create-ticket-field'}>
      <label htmlFor={id}>{label}<span aria-hidden="true"> *</span></label>
      {options ? (
        <select {...props}>
          <option value="">Select {label.toLowerCase()}</option>
          {options.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
      ) : multiline ? (
        <textarea {...props} rows={5} />
      ) : (
        <input {...props} type={type} autoComplete={autoComplete} />
      )}
      {error && <p id={id + '-error'} className="create-ticket-field__error">{error}</p>}
    </div>
  )
}

function EditForm({ ticket, id, detailsPath }) {
  const navigate = useNavigate()
  const [values, setValues] = useState(() => getInitialValues(ticket))
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const pending = useRef(false)
  const mounted = useRef(false)

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  function updateField(name, value) {
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
    setMessage('')
  }

  async function saveChanges(event) {
    event.preventDefault()
    if (pending.current) return

    const payload = Object.fromEntries(fields.map(({ name }) => [name, values[name].trim()]))
    payload.email = payload.email.toLowerCase()
    const fieldErrors = validate(payload)
    setErrors(fieldErrors)

    if (Object.keys(fieldErrors).length > 0) {
      setMessage('Check the highlighted fields.')
      event.currentTarget.elements.namedItem(Object.keys(fieldErrors)[0])?.focus()
      return
    }

    pending.current = true
    setSubmitting(true)
    setMessage('')

    try {
      await updateTicket(id, payload)
      if (mounted.current) {
        toast.success('Ticket updated.')
        navigate(detailsPath, { replace: true })
      }
    } catch (error) {
      if (mounted.current) {
        const serverErrors = getServerFieldErrors(error)
        const notice = Object.keys(serverErrors).length > 0
          ? 'Could not save changes. Check the highlighted fields.'
          : 'Could not save changes. Try again.'
        setErrors(serverErrors)
        setMessage(notice)
        toast.error(notice)
      }
    } finally {
      pending.current = false
      if (mounted.current) setSubmitting(false)
    }
  }

  return (
    <form className="create-ticket-card" aria-labelledby="edit-ticket-heading" noValidate onSubmit={saveChanges}>
      <div className="create-ticket-heading">
        <div>
          <h2 id="edit-ticket-heading">Ticket details</h2>
          <p>Fields marked * are required.</p>
        </div>
      </div>
      {message && <p className="create-ticket-alert" role="alert">{message}</p>}
      <fieldset className="create-ticket-fields" disabled={submitting}>
        <legend className="create-ticket-visually-hidden">Ticket information</legend>
        {fields.map((field) => (
          <EditField key={field.name} field={field} value={values[field.name]} error={errors[field.name]} onChange={updateField} />
        ))}
      </fieldset>
      <div className="create-ticket-actions">
        <Link className="create-ticket-button" to={detailsPath}>Cancel</Link>
        <button className="create-ticket-button create-ticket-button--primary" type="submit" disabled={submitting}>
          {submitting ? 'Saving Changes...' : 'Save Changes'}
        </button>
      </div>
    </form>
  )
}

function EditTicketRecord({ id, detailsPath }) {
  const [request, setRequest] = useState({ attempt: 0, status: 'loading' })
  const { attempt, status, ticket } = request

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
        const failure = httpStatus === 404 ? 'not-found' : httpStatus === 400 ? 'invalid' : 'error'
        setRequest({ attempt, status: failure })
      }
    }

    loadTicket()
    return () => {
      active = false
    }
  }, [id, attempt])

  if (status === 'loading') {
    return <p className="create-ticket-card edit-ticket-feedback" role="status">Loading ticket…</p>
  }

  if (status === 'invalid') return <InvalidTicket />

  if (status === 'not-found') {
    return (
      <section className="create-ticket-card edit-ticket-feedback" aria-labelledby="edit-ticket-not-found">
        <h2 id="edit-ticket-not-found">Ticket Not Found</h2>
        <p>This ticket may have been deleted or the link may be incorrect.</p>
      </section>
    )
  }

  if (status === 'error') {
    return (
      <div className="create-ticket-card edit-ticket-feedback">
        <p role="alert">Could not load the ticket. Try again to open the form.</p>
        <button
          className="create-ticket-button"
          type="button"
          onClick={() => setRequest((current) => ({ attempt: current.attempt + 1, status: 'loading' }))}
        >
          Retry
        </button>
      </div>
    )
  }

  return <EditForm ticket={ticket} id={id} detailsPath={detailsPath} />
}

function InvalidTicket() {
  return (
    <section className="create-ticket-card edit-ticket-feedback" aria-labelledby="edit-invalid-ticket-id">
      <h2 id="edit-invalid-ticket-id">Invalid Ticket ID</h2>
      <p>Return to All Tickets to select a ticket to edit.</p>
    </section>
  )
}

export default function EditTicket() {
  const { id } = useParams()
  const validId = objectIdFormat.test(id ?? '')
  const detailsPath = validId ? '/tickets/' + encodeURIComponent(id) : '/tickets'

  return (
    <div className="create-ticket-page">
      <Link className="create-ticket-back" to={detailsPath}>
        <ArrowLeft size={17} aria-hidden="true" /> {validId ? 'Back to Ticket Details' : 'Back to All Tickets'}
      </Link>
      {validId ? <EditTicketRecord key={id} id={id} detailsPath={detailsPath} /> : <InvalidTicket />}
    </div>
  )
}
