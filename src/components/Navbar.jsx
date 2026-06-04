import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function Navbar() {
  const { userProfile, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  async function handleLogout() {
    await logout()
    navigate('/login')
  }

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          ⚽ <span>Polla Mundial 2026</span>
        </Link>

        <div className="navbar-right">
          {userProfile?.role === 'admin' && (
            <>
              {location.pathname !== '/admin' && (
                <Link to="/admin" className="navbar-link">Panel Admin</Link>
              )}
              {location.pathname === '/admin' && (
                <Link to="/" className="navbar-link">Ver Polla</Link>
              )}
            </>
          )}
          <div className="navbar-user">
            <span className="navbar-name">{userProfile?.displayName || 'Usuario'}</span>
            {userProfile?.role === 'admin' && (
              <span className="badge badge-admin">Admin</span>
            )}
          </div>
          <button onClick={handleLogout} className="btn btn-outline btn-sm">
            Salir
          </button>
        </div>
      </div>
    </nav>
  )
}
