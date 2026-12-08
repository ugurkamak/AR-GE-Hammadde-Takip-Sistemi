import { useEffect, useState } from 'react'
import Icon, { type IconName } from '../Icon'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

type MenuItem = { to: string; icon: IconName; label: string; end?: boolean; adminOnly?: boolean }

const MENU: MenuItem[] = [
  { to: '/', icon: 'home', label: 'Ana sayfa', end: true },
  { to: '/hammaddeler', icon: 'box', label: 'Hammadde deposu' },
  { to: '/hammadde-girisi', icon: 'plus', label: 'Hammadde girişi', adminOnly: true },
  { to: '/qr-okut', icon: 'qr', label: 'QR kod okut' },
  { to: '/kullanim-testler', icon: 'beaker', label: 'Kullanım & testler' },
  { to: '/depo', icon: 'pin', label: 'Depo / raflar' },
  { to: '/raporlar', icon: 'chart', label: 'Raporlar' },
  { to: '/islem-gecmisi', icon: 'clock', label: 'Son işlemler' },
  { to: '/etiketler', icon: 'tag', label: 'Etiketler' },
  { to: '/kullanicilar', icon: 'users', label: 'Kullanıcılar', adminOnly: true },
  { to: '/ayarlar', icon: 'settings', label: 'Ayarlar' },
]

const MOBILE_MENU: MenuItem[] = [
  { to: '/', icon: 'home', label: 'Ana sayfa', end: true },
  { to: '/hammaddeler', icon: 'box', label: 'Hammaddeler' },
  { to: '/qr-okut', icon: 'qr', label: 'QR okut' },
  { to: '/kullanim-testler', icon: 'beaker', label: 'Kullanım' },
  { to: '/depo', icon: 'pin', label: 'Depo' },
]

const MENU_GROUPS = [
  { title: 'Çalışma alanı', items: MENU.slice(0, 6) },
  { title: 'Kayıtlar ve raporlar', items: MENU.slice(6, 9) },
  { title: 'Yönetim', items: MENU.slice(9) },
]

export default function Layout() {
  const { profile, isAdmin, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const nav = useNavigate()
  const { pathname } = useLocation()

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!open) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open])

  const close = () => setOpen(false)
  const pageTitle =
    MENU.find((item) => item.to === pathname)?.label ??
    MENU.find((item) => item.to !== '/' && pathname.startsWith(`${item.to}/`))?.label ??
    (pathname.startsWith('/hammadde/') || pathname.startsWith('/numune/')
      ? 'Hammadde detayı'
      : 'AR-GE Hammadde')

  const displayName = profile?.full_name?.trim() || 'Kullanıcı'
  const initials = displayName.slice(0, 1).toLocaleUpperCase('tr-TR')

  return (
    <div className="app">
      {open && <button className="scrim no-print" onClick={close} aria-label="Menüyü kapat" />}
      <aside id="app-sidebar" className={`sidebar no-print ${open ? 'open' : ''}`} aria-label="Uygulama menüsü">
        <div className="brand">
          <div className="logo">
            <span className="brand-mark"><Icon name="flask" size={22} /></span>
            <span className="brand-copy">
              <strong>AR-GE Hammadde</strong>
              <span>Numune ve stok yönetimi</span>
            </span>
          </div>
        </div>

        <nav className="nav" aria-label="Ana menü">
          {MENU_GROUPS.map((group) => {
            const visibleItems = group.items.filter((item) => !item.adminOnly || isAdmin)
            if (!visibleItems.length) return null
            return (
              <div className="nav-group" key={group.title}>
                <div className="nav-title">{group.title}</div>
                {visibleItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={close}
                    title={item.label}
                  >
                    <span className="ico"><Icon name={item.icon} size={18} /></span>
                    <span className="nav-label">{item.label}</span>
                  </NavLink>
                ))}
              </div>
            )
          })}
        </nav>

        <div className="sidebar-foot">
          <div className="user-chip">
            <span className="avatar" aria-hidden="true">{initials}</span>
            <div className="user-meta">
              <span className="who" title={displayName}>{displayName}</span>
              <span className="role">{isAdmin ? 'Yönetici / depo sorumlusu' : 'AR-GE kullanıcısı'}</span>
            </div>
          </div>
          <button
            type="button"
            className="btn-sm btn-signout"
            onClick={async () => {
              close()
              await signOut()
              nav('/giris', { replace: true })
            }}
          >
            <Icon name="logout" size={16} />
            <span>Çıkış yap</span>
          </button>
        </div>
      </aside>

      <div className="main">
        <header className="topbar no-print">
          <button
            type="button"
            className="menu-toggle"
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? 'Menüyü kapat' : 'Menüyü aç'}
            aria-controls="app-sidebar"
            aria-expanded={open}
          >
            <Icon name="menu" size={21} />
          </button>
          <div className="topbar-title">
            <strong>{pageTitle}</strong>
            <span>AR-GE Hammadde Yönetim Sistemi</span>
          </div>
          <NavLink to="/qr-okut" className="topbar-qr" onClick={close}>
            <Icon name="qr" size={18} />
            <span>QR kod okut</span>
          </NavLink>
        </header>

        <main className="content">
          <Outlet />
        </main>

        <nav className="mobile-nav no-print" aria-label="Hızlı gezinme">
          {MOBILE_MENU.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} onClick={close}>
              <span className="mobile-nav-icon"><Icon name={item.icon} size={20} /></span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  )
}
