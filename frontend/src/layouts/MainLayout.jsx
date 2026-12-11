import { useEffect, useRef, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import Sidebar from '../components/Sidebar.jsx'

export default function MainLayout({ title }) {
  const { pathname } = useLocation()
  const [menuPath, setMenuPath] = useState(null)
  const menuOpen = menuPath === pathname
  const toggleRef = useRef(null)
  const contentRef = useRef(null)
  const previousPath = useRef(pathname)

  useEffect(() => {
    document.title = `${title} | ResolveIT`
  }, [title])

  useEffect(() => {
    if (previousPath.current !== pathname) {
      previousPath.current = pathname
      contentRef.current.focus()
    }
  }, [pathname])

  function closeMobileMenu(event) {
    if (event.key === 'Escape' && menuOpen && toggleRef.current.getClientRects().length) {
      setMenuPath(null)
      toggleRef.current.focus()
    }
  }

  return (
    <div className="app-shell" onKeyDown={closeMobileMenu}>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Navbar
        title={title}
        menuOpen={menuOpen}
        onToggle={() => setMenuPath(menuOpen ? null : pathname)}
        toggleRef={toggleRef}
      />
      <Sidebar
        open={menuOpen}
        onNavigate={(event) => {
          if (menuOpen && event.button === 0 &&
              !event.metaKey && !event.altKey && !event.ctrlKey && !event.shiftKey) {
            setMenuPath(null)
            contentRef.current.focus()
          }
        }}
      />
      <main id="main-content" className="app-content" ref={contentRef} tabIndex={-1}>
        <Outlet />
      </main>
    </div>
  )
}
