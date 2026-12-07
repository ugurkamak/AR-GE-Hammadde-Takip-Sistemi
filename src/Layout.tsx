import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Icon from './Icon'
import type { IconName } from './Icon'

type MenuItem = { to: string; icon: IconName; label: string; end?: boolean; adminOnly?: boolean }

const MENU_GROUPS: { title: string; items: MenuItem[] }[] = [
  {
    title: 'Genel',
    items: [
      { to: '/', icon: 'home', label: 'Ana sayfa', end: true },
      { to: '/hammaddeler', icon: 'box', label: 'Hammadde deposu' },
      { to: '/depo', icon: 'grid', label: 'Depo / raflar' },
    ],
  },
  {
    title: 'Laboratuvar',
    items: [
      { to: '/hammadde-girisi', icon: 'plus', label: 'Hammadde girişi', adminOnly: true },
      { to: '/qr-okut', icon: 'qr', label: 'QR kod okut' },
      { to: '/kullanim-testler', icon: 'beaker', label: 'Kullanım & testler' },
      { to: '/etiketler', icon: 'tag', label: 'Etiketler' },
    ],
  },
  {
    title: 'Takip',
    items: [
      { to: '/raporlar', icon: 'chart', label: 'Raporlar' },
      { to: '/islem-gecmisi', icon: 'clock', label: 'Son işlemler' },
    ],
  },
  {
    title: 'Yönetim',
    items: [
      { to: '/kullanicilar', icon: 'users', label: 'Kullanıcılar', adminOnly: true },
      { to: '/ayarlar', icon: 'settings', label: 'Ayarlar' },
    ],
  },
]

const MOBILE_MENU: MenuItem[] = [
  { to: '/', icon: 'home', label: 'Ana sayfa', end: true },
  { to: '/hammaddeler', icon: 'box', label: 'Hammaddeler' },
  { to: '/qr-okut', icon: 'qr', label: 'QR okut' },
  { to: '/kullanim-testler', icon: 'beaker', label: 'Kullanım' },
  { to: '/depo', icon: 'grid', label: 'Depo' },
]

function initials(name?: string | null) {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return '?'
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toLocaleUpperCase('tr-TR')
}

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
          {MENU_GROUPS.map((g) => {
            const items = g.items.filter((m) => !m.adminOnly || isAdmin)
            if (!items.length) return null
            return (
              <div className="nav-group" key={g.title}>
                <div className="nav-title">{g.title}</div>
                {items.map((m) => (
                  <NavLink key={m.to} to={m.to} end={m.end} onClick={close}>
                    <span className="ico" aria-hidden><Icon name={m.icon} /></span>
                    {m.label}
                  </NavLink>
                ))}
              </div>
            )
          })}
        </nav>
        <div className="sidebar-foot">
          <div className="user-chip">
            <span className="avatar" aria-hidden>{initials(profile?.full_name)}</span>
            <span className="user-meta">
              <span className="who">{profile?.full_name}</span>
              <span className="role">{isAdmin ? 'Yönetici / depo sorumlusu' : 'AR-GE kullanıcısı'}</span>
            </span>
          </div>
          <button
            className="btn-sm btn-signout"
            onClick={async () => {
              await signOut()
              nav('/giris')
            }}
          >
            <Icon name="logout" size={15} /> Çıkış yap
          </button>
        </div>
      </aside>

      <div className="main">
        <header className="topbar no-print">
          <button className="menu-toggle" onClick={() => setOpen(!open)} aria-label="Menüyü aç" aria-expanded={open}><Icon name="menu" size={22} /></button>
          <div className="topbar-title">
            <strong>AR-GE Hammadde</strong>
            <span>Numune ve stok yönetimi</span>
          </div>
          <NavLink to="/qr-okut" className="topbar-qr"><Icon name="qr" size={18} /> <span>QR okut</span></NavLink>
        </header>
        <main className="content">
          <Outlet />
        </main>
        <nav className="mobile-nav no-print" aria-label="Hızlı gezinme">
          {MOBILE_MENU.map((m) => (
            <NavLink key={m.to} to={m.to} end={m.end} onClick={close}>
              <span className="mobile-nav-icon" aria-hidden><Icon name={m.icon} size={21} /></span>
              <span>{m.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  )
}
