import { useEffect, useRef, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import toast from 'react-hot-toast'
import { Link, useNavigate } from 'react-router-dom'
import StatusBadge from '../components/StatusBadge.jsx'
import { createTicket } from '../services/ticketService.js'
import './CreateTicket.css'

const fields = [
  { name: 'title', label: 'Title', required: true },
  { name: 'category', label: 'Category', required: true, options: ['Hardware', 'Software', 'Network', 'Access', 'Security', 'Other'] },
  { name: 'description', label: 'Description', required: true, multiline: true },
  { name: 'reportedBy', label: 'Reported by', required: true, autoComplete: 'name' },
  { name: 'email', label: 'Email', type: 'email', required: true, autoComplete: 'email' },
  { name: 'priority', label: 'Priority', options: ['Low', 'Medium', 'High'] },
]

const initialValues = { title: '', category: '', description: '', reportedBy: '', email: '', priority: 'Medium' }
const emailFormat = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validate(values) {
  const errors = {}

  for (const { name, label, required, options } of fields) {
    if (required && !values[name]) {
      errors[name] = label + ' is required.'
    } else if (options && !options.includes(values[name])) {
      errors[name] = 'Select a valid ' + label.toLowerCase() + '.'
    }
  }

  if (values.email && !emailFormat.test(values.email)) {
    errors.email = 'Enter a valid email address.'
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

function TicketField({ field, value, error, onChange }) {
  const { name, label, required, options, multiline, type = 'text', autoComplete } = field
  const id = 'create-ticket-' + name
  const props = {
    id,
    name,
    value,
    required,
    onChange: (event) => onChange(name, event.target.value),
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? id + '-error' : undefined,
  }

  return (
    <div className={multiline ? 'create-ticket-field create-ticket-field--full' : 'create-ticket-field'}>
      <label htmlFor={id}>{label}{required && <span aria-hidden="true"> *</span>}</label>
      {options ? (
        <select {...props}>
          {required && <option value="">Select a category</option>}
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

export default function CreateTicket() {
  const navigate = useNavigate()
  const [values, setValues] = useState(initialValues)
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

  async function submitTicket(event) {
    event.preventDefault()
    if (pending.current) return

    const payload = {
      title: values.title.trim(),
      description: values.description.trim(),
      reportedBy: values.reportedBy.trim(),
      email: values.email.trim().toLowerCase(),
      category: values.category,
      priority: values.priority,
    }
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
      await createTicket(payload)
      if (mounted.current) {
        toast.success('Ticket created.')
        navigate('/tickets', { replace: true })
      }
    } catch (error) {
      if (mounted.current) {
        const serverErrors = getServerFieldErrors(error)
        const notice = Object.keys(serverErrors).length > 0
          ? 'Could not create the ticket. Check the highlighted fields.'
          : 'Could not create the ticket. Try again.'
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
    <div className="create-ticket-page">
      <Link className="create-ticket-back" to="/tickets">
        <ArrowLeft size={17} aria-hidden="true" /> Back to All Tickets
      </Link>
      <form className="create-ticket-card" aria-labelledby="ticket-form-heading" noValidate onSubmit={submitTicket}>
        <div className="create-ticket-heading">
          <div>
            <h2 id="ticket-form-heading">Ticket details</h2>
            <p>Describe the issue and who reported it. Fields marked * are required.</p>
          </div>
          <p className="create-ticket-status">Initial status <StatusBadge status="Open" /></p>
        </div>
        {message && <p className="create-ticket-alert" role="alert">{message}</p>}
        <fieldset className="create-ticket-fields" disabled={submitting}>
          <legend className="create-ticket-visually-hidden">Ticket information</legend>
          {fields.map((field) => (
            <TicketField
              key={field.name}
              field={field}
              value={values[field.name]}
              error={errors[field.name]}
              onChange={updateField}
            />
          ))}
        </fieldset>
        <div className="create-ticket-actions">
          <Link className="create-ticket-button" to="/tickets">Cancel</Link>
          <button className="create-ticket-button create-ticket-button--primary" type="submit" disabled={submitting}>
            {submitting ? 'Creating Ticket...' : 'Create Ticket'}
          </button>
        </div>
      </form>
    </div>
  )
}
