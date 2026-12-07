import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import type { ReactNode } from 'react'

export default function ProtectedRoute({ children, adminOnly }: { children: ReactNode; adminOnly?: boolean }) {
  const { session, profile, loading } = useAuth()
  const loc = useLocation()

  if (loading) return <div className="spinner">Yükleniyor…</div>
  if (!session) return <Navigate to="/giris" state={{ from: loc.pathname }} replace />
  if (profile && !profile.is_active)
    return (
      <div className="card" style={{ margin: 40 }}>
        <div className="card-b">
          <h2>Hesabınız pasif durumda</h2>
          <p className="muted">Erişim için depo sorumlusu hesabınızı tekrar aktif etmeli.</p>
        </div>
      </div>
    )
  if (adminOnly && profile?.role !== 'admin')
    return (
      <div className="card">
        <div className="card-b">
          <h2>Bu sayfa yöneticilere açık</h2>
          <p className="muted">Hammadde girişi, kullanıcı yönetimi ve stok düzeltme yalnızca depo sorumlusu tarafından yapılır.</p>
        </div>
      </div>
    )
  return <>{children}</>
}
