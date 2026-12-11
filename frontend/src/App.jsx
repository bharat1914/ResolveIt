import { BrowserRouter, matchRoutes, useLocation, useRoutes } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import MainLayout from './layouts/MainLayout.jsx'
import CreateTicket from './pages/CreateTicket.jsx'
import Dashboard from './pages/Dashboard.jsx'
import EditTicket from './pages/EditTicket.jsx'
import NotFound from './pages/NotFound.jsx'
import TicketDetails from './pages/TicketDetails.jsx'
import Tickets from './pages/Tickets.jsx'
import './App.css'

const pages = [
  { index: true, title: 'Dashboard', element: <Dashboard /> },
  { path: 'tickets', title: 'All Tickets', element: <Tickets /> },
  { path: 'tickets/new', title: 'Create Ticket', element: <CreateTicket /> },
  { path: 'tickets/:id', title: 'Ticket Details', element: <TicketDetails /> },
  { path: 'tickets/:id/edit', title: 'Edit Ticket', element: <EditTicket /> },
  { path: '*', title: 'Page Not Found', element: <NotFound /> },
]

function AppRoutes() {
  const { pathname } = useLocation()
  const title = matchRoutes(pages, pathname)?.at(-1)?.route.title ?? 'ResolveIT'

  return useRoutes([
    { element: <MainLayout title={title} />, children: pages },
  ])
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
      <Toaster position="top-right" />
    </BrowserRouter>
  )
}
