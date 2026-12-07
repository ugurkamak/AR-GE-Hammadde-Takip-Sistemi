import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const MENU = [
  { to: '/', icon: '⌂', label: 'Ana sayfa', end: true },
  { to: '/hammaddeler', icon: '▦', label: 'Hammadde deposu' },
  { to: '/hammadde-girisi', icon: '+', label: 'Hammadde girişi', adminOnly: true },
  { to: '/qr-okut', icon: '▣', label: 'QR kod okut' },
  { to: '/kullanim-testler', icon: '⚗', label: 'Kullanım & testler' },
  { to: '/depo', icon: '⌖', label: 'Depo / raflar' },
  { to: '/raporlar', icon: '▤', label: 'Raporlar' },
  { to: '/islem-gecmisi', icon: '◷', label: 'Son işlemler' },
  { to: '/etiketler', icon: '▧', label: 'Etiketler' },
  { to: '/kullanicilar', icon: '♙', label: 'Kullanıcılar', adminOnly: true },
  { to: '/ayarlar', icon: '⚙', label: 'Ayarlar' },
]

const MOBILE_MENU = [
  { to: '/', icon: '⌂', label: 'Ana sayfa', end: true },
  { to: '/hammaddeler', icon: '▦', label: 'Hammaddeler' },
  { to: '/qr-okut', icon: '▣', label: 'QR okut' },
  { to: '/kullanim-testler', icon: '⚗', label: 'Kullanım' },
  { to: '/depo', icon: '⌖', label: 'Depo' },
]

export default function Layout() {
  const { profile, isAdmin, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const nav = useNavigate()
  const close = () => setOpen(false)

  return (
    <div className="app">
      {open && <div className="scrim no-print" onClick={close} />}
      <aside className={`sidebar no-print ${open ? 'open' : ''}`}>
        <div className="brand">
          <div className="logo">
            <span className="swatch" aria-hidden />
            <span>
              <strong>AR-GE Hammadde</strong>
              <span>Numune ve stok yönetimi</span>
            </span>
          </div>
        </div>
        <nav className="nav" aria-label="Ana menü">
          {MENU.filter((m) => !m.adminOnly || isAdmin).map((m) => (
            <NavLink key={m.to} to={m.to} end={m.end} onClick={close}>
              <span className="ico" aria-hidden>{m.icon}</span>
              {m.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-foot">
          <div className="who">{profile?.full_name}</div>
          <div className="role">{isAdmin ? 'Yönetici / depo sorumlusu' : 'AR-GE kullanıcısı'}</div>
          <button
            className="btn-sm"
            onClick={async () => {
              await signOut()
              nav('/giris')
            }}
          >
            Çıkış yap
          </button>
        </div>
      </aside>

      <div className="main">
        <header className="topbar no-print">
          <button className="menu-toggle" onClick={() => setOpen(!open)} aria-label="Menüyü aç" aria-expanded={open}>☰</button>
          <div className="topbar-title">
            <strong>AR-GE Hammadde</strong>
            <span>Numune ve stok yönetimi</span>
          </div>
          <NavLink to="/qr-okut" className="topbar-qr">▣ <span>QR okut</span></NavLink>
        </header>
        <main className="content">
          <Outlet />
        </main>
        <nav className="mobile-nav no-print" aria-label="Hızlı gezinme">
          {MOBILE_MENU.map((m) => (
            <NavLink key={m.to} to={m.to} end={m.end} onClick={close}>
              <span className="mobile-nav-icon" aria-hidden>{m.icon}</span>
              <span>{m.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  )
}
