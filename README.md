# ResolveIT – IT Helpdesk Ticket Management System

ResolveIT is a MERN application for logging, tracking, and resolving IT helpdesk tickets. It brings ticket details, priority, and resolution status into one place so a helpdesk can see which requests need attention.

## Problem statement

When IT requests arrive through separate emails and messages, staff can lose track of the reporter, urgency, and current status. ResolveIT keeps those details in a ticket list and shows the overall workload on a dashboard.

## Features

- Create, view, edit, and delete tickets. Deletion requires confirmation.
- Search ticket titles and reporter names without regard to case. Combine search with category, priority, and status filters.
- See total, open, in-progress, and resolved counts, a status breakdown, and up to five recent tickets.
- Use the app from a desktop or mobile browser. Forms have visible labels and inline validation, and the layout supports keyboard navigation.
- See loading, empty, and error states, retry failed reads, and receive feedback after create, update, and delete actions.

## Technology and architecture

React renders the interface. React Router DOM handles navigation, Lucide React supplies icons, React Hot Toast provides notifications, and custom CSS controls the layout. Vite runs the development server and builds the frontend. Axios sends requests to Express on Node.js. Mongoose validates and stores tickets in MongoDB.

```text
React pages -> ticketService.js -> Axios (/api)
            -> Vite development proxy -> Express (/api/tickets)
            -> ticket controller -> Mongoose Ticket model -> MongoDB
```

In development, the browser loads the frontend at `http://localhost:5173`. Vite forwards `/api` to the Express backend at `http://localhost:5000` and preserves the path.

## Project structure

```text
resolveit/
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── config/db.js
│   ├── controllers/ticketController.js
│   ├── models/Ticket.js
│   ├── routes/ticketRoutes.js
│   ├── package.json
│   ├── package-lock.json
│   └── server.js
└── frontend/
    ├── index.html
    ├── package.json
    ├── package-lock.json
    ├── vite.config.js
    └── src/
        ├── api/axiosClient.js
        ├── components/
        ├── layouts/MainLayout.jsx
        ├── pages/
        ├── services/ticketService.js
        ├── App.jsx
        └── main.jsx
```

## Local setup

### Prerequisites

- Node.js `v24.22.1` and npm `11.19.1` were verified in the project workspace.
- Install MongoDB Community Server and start the local service before running Express. The example expects MongoDB on `127.0.0.1:27017` and uses a database named `resolveit`. The application uses that database as soon as it connects.
- Use two terminals, one for Express and one for Vite.

### Backend

From the project root, run these commands in PowerShell.

```powershell
Set-Location backend
npm ci
Copy-Item .env.example .env
npm run dev
```

Copy the example only on a fresh setup. If you already have a backend environment file, keep it and make sure it defines the keys below. Use `npm start` to run Express without Nodemon.

| Variable | Purpose | Local value |
| --- | --- | --- |
| `MONGODB_URI` | Required Mongoose connection string | `mongodb://127.0.0.1:27017/resolveit` |
| `PORT` | Express listening port | `5000` |

Express starts listening after MongoDB connects. Keep credentials in your local environment. The checked-in example contains a credential-free localhost URI. Keep the backend on port `5000` for the existing Vite proxy.

### Frontend

From the project root in a second terminal, run these commands.

```powershell
Set-Location frontend
npm ci
npm run dev
```

Open `http://localhost:5173`. The frontend uses the existing proxy and requires no environment file for the local demo.

## REST API

Requests with bodies use `Content-Type: application/json`. Ticket IDs are MongoDB ObjectIds.

| Method | Path | Purpose | Expected statuses |
| --- | --- | --- | --- |
| GET | `/` | Read the Express status message | `200` |
| POST | `/api/tickets` | Create a ticket | `201`, `400`, `500` |
| GET | `/api/tickets` | List tickets newest first | `200`, `500` |
| GET | `/api/tickets/:id` | Read a ticket | `200`, `400`, `404`, `500` |
| PATCH | `/api/tickets/:id` | Update supplied ticket fields | `200`, `400`, `404`, `500` |
| DELETE | `/api/tickets/:id` | Delete a ticket | `200`, `400`, `404`, `500` |

Example `POST /api/tickets` body

```json
{
  "title": "Printer unavailable",
  "description": "The shared printer shows an offline message.",
  "reportedBy": "Sample Reporter",
  "email": "reporter@example.com",
  "category": "Hardware",
  "priority": "Medium"
}
```

Illustrative `201 Created` response

```json
{
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "title": "Printer unavailable",
    "description": "The shared printer shows an offline message.",
    "reportedBy": "Sample Reporter",
    "email": "reporter@example.com",
    "category": "Hardware",
    "priority": "Medium",
    "status": "Open",
    "createdAt": "2026-01-15T10:00:00.000Z",
    "updatedAt": "2026-01-15T10:00:00.000Z",
    "__v": 0
  }
}
```

A list response wraps an array in `data`. A successful PATCH wraps the updated ticket, and a successful DELETE returns `{ "data": { "id": "..." } }`.

### Ticket values and validation

| Field | Supported values |
| --- | --- |
| Category | Hardware, Software, Network, Access, Security, Other |
| Priority | Low, Medium, High. Defaults to Medium. |
| Status | Open, In Progress, Resolved. Defaults to Open. |

Title, description, reporter name, email, and category are required on creation. Priority and status use their defaults when omitted. The forms trim text and lowercase email, and Mongoose validates required fields, email format, and allowed choices. The API accepts only approved ticket fields for writes. PATCH validates the supplied fields.

Invalid input returns `400`, potentially with safe field-specific messages in `details`. Malformed JSON returns `400`, and oversized request bodies return `413`. Missing tickets and unmatched API paths return `404`. Unexpected errors return a generic `500` message.

```json
{
  "error": "One or more ticket fields are invalid.",
  "details": {
    "title": "title is required."
  }
}
```

## Verified testing

Step 9 used the real localhost frontend, Express API, and MongoDB. Direct and proxied list requests both returned `200` with matching JSON. Frontend lint and the production build passed.

| Live check | Observed result |
| --- | --- |
| Create three fictional tickets | Three `201` responses with distinct MongoDB IDs. Each individual GET returned `200`. |
| List, search, filters, and details | All three records appeared. Mixed-case search and combined filters worked. Ticket details matched the stored fields. |
| Validation and lookup errors | Required fields and invalid email blocked form submission. An invalid ID returned `400` and a nonexistent ID returned `404`. |
| Update two test tickets | Both PATCH requests returned `200`. In Progress and Resolved persisted after browser refresh. |
| Delete cancellation and confirmation | Cancellation sent no DELETE. Confirmed deletion returned `200` for one newly created record. Its subsequent GET returned `404`. |
| Dashboard counts | Total/Open/In Progress/Resolved matched the API at each checkpoint. After creation the counts were 3/3/0/0, after edits 3/1/1/1, and after deletion 2/0/1/1. |

The two retained fictional test tickets were left in place after the live run. There is no automated backend test suite included. To rerun the frontend checks, use `npm run lint` and `npm run build` from `frontend/`.

## Demonstration

1. Start MongoDB, Express, and Vite, then open the dashboard and compare the counts with All Tickets.
2. On a local demo database, create a fictional ticket and review its default Open status. Try an empty field or invalid email to show inline validation.
3. Find the ticket by title or reporter, combine filters, and open Ticket Details. Edit its status and refresh to show persistence.
4. Show deletion cancellation on a ticket created for the demo. Confirm deletion only when that demo record can be removed.
5. Resize the browser to a mobile width and use keyboard navigation to show the compact menu, forms, and scrollable ticket table.

## Known limitations

ResolveIT is intended for local demonstration. It does not implement authentication or authorization. The list endpoint returns every ticket, and the frontend computes filters and dashboard counts from that response. Server-side pagination is not implemented.

There is no production hosting configuration. A hosted version would need a route from `/api` to Express, frontend route fallback, and access controls before exposing ticket data.
