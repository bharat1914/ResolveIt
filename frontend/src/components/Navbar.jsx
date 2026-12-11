import { Menu, X } from 'lucide-react'

export default function Navbar({ title, menuOpen, onToggle, toggleRef }) {
  return (
    <header className="navbar">
      <button
        ref={toggleRef}
        type="button"
        className="navbar__toggle"
        aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
        aria-controls="app-sidebar"
        aria-expanded={menuOpen}
        onClick={onToggle}
      >
        {menuOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
      </button>
      <h1>{title}</h1>
    </header>
  )
}
