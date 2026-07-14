import { Navigate } from 'react-router-dom'
import { useAdminAuth } from '../context/AdminAuthContext'

export default function AdminPrivateRoute({ children }) {
  const { admin, loading } = useAdminAuth()
  if (loading) return null
  return admin ? children : <Navigate to="/admin/login" replace />
}
