import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function ProtectedRoute({ children, requireApproval, requireAdmin }) {
  const { currentUser, userProfile } = useAuth()

  if (!currentUser) return <Navigate to="/login" replace />

  if (requireAdmin) {
    if (userProfile?.role !== 'admin') return <Navigate to="/" replace />
    return children
  }

  if (requireApproval) {
    if (userProfile?.paymentStatus !== 'approved') return <Navigate to="/pending" replace />
    return children
  }

  // /pending route: if already approved, redirect to dashboard
  if (userProfile?.paymentStatus === 'approved') {
    return <Navigate to="/" replace />
  }

  return children
}
