import axiosClient from '../api/axiosClient.js'

export async function createTicket(ticket) {
  const response = await axiosClient.post('/tickets', ticket)
  return response.data.data
}

export async function getAllTickets() {
  const response = await axiosClient.get('/tickets')
  return response.data.data
}

export async function getTicketById(id) {
  const response = await axiosClient.get(`/tickets/${encodeURIComponent(id)}`)
  return response.data.data
}

export async function updateTicket(id, ticket) {
  const response = await axiosClient.patch(`/tickets/${encodeURIComponent(id)}`, ticket)
  return response.data.data
}

export async function deleteTicket(id) {
  const response = await axiosClient.delete(`/tickets/${encodeURIComponent(id)}`)
  return response.data.data
}
