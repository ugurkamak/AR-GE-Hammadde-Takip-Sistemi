import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import Icon from '../components/Icon'
import type { IconName } from '../components/Icon'
import { dt, qty } from '../lib/helpers'
import { RESULT_COLOR, RESULT_LABEL } from '../lib/constants'
import { stockMeter, swatchFor } from '../lib/swatch'
import type { Material, TestResult, Usage } from '../lib/types'

type Stats = Record<string, number>

function Dot({ color }: { color?: string | null }) {
  const sw = swatchFor(color)
  return <span className={`dot-swatch ${sw.known ? '' : 'unknown'}`} style={sw.known ? { background: sw.bg } : undefined} aria-hidden />
}

export default function Dashboard() {
  const nav = useNavigate()
  const { profile } = useAuth()
  const [stats, setStats] = useState<Stats | null>(null)
  const [recent, setRecent] = useState<Material[]>([])
  const [usages, setUsages] = useState<Usage[]>([])
  const [pending, setPending] = useState<Material[]>([])
  const [critical, setCritical] = useState<Material[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    ;(async () => {
      const [s, r, u, p, c] = await Promise.all([
        supabase.rpc('dashboard_stats'),
        supabase.from('materials_view').select('*').order('created_at', { ascending: false }).limit(8),
        supabase
          .from('usages')
          .select('*, profiles(full_name), materials(name, sample_no, unit)')
          .eq('is_used', true)
          .order('created_at', { ascending: false })
          .limit(6),
        supabase.from('materials_view').select('*').eq('test_result', 'bekliyor').order('arrival_date').limit(6),
        supabase.from('materials_view').select('*').eq('is_critical', true).order('name').limit(6),
      ])
      setStats((s.data as Stats) ?? null)
      setRecent((r.data as Material[]) ?? [])
      setUsages((u.data as Usage[]) ?? [])
      setPending((p.data as Material[]) ?? [])
      setCritical((c.data as Material[]) ?? [])
      setLoading(false)
    })()
  }, [])

  if (loading) return <div className="spinner">Yükleniyor…</div>

  const kpis: { key: string; label: string; to: string; color: string; icon: IconName }[] = [
    { key: 'toplam', label: 'Toplam hammadde', to: '/hammaddeler', color: '#2b3c4e', icon: 'layers' },
    { key: 'depoda', label: 'Depoda', to: '/hammaddeler?durum=depoda', color: '#2b6cb0', icon: 'box' },
    { key: 'kullanimda', label: 'Kullanımda', to: '/hammaddeler?durum=kullanimda', color: '#d9772b', icon: 'beaker' },
    { key: 'test_bekleyen', label: 'Test bekleyen', to: '/hammaddeler?sonuc=bekliyor', color: '#b58105', icon: 'flask' },
    { key: 'olumlu', label: 'Olumlu', to: '/hammaddeler?sonuc=olumlu', color: '#2f8f5b', icon: 'check' },
    { key: 'olumsuz', label: 'Olumsuz', to: '/hammaddeler?sonuc=olumsuz', color: '#c0392b', icon: 'alert' },
    { key: 'kritik', label: 'Kritik stok', to: '/hammaddeler?kritik=1', color: '#c0392b', icon: 'alert' },
    { key: 'biten', label: 'Biten', to: '/hammaddeler?durum=bitti', color: '#7a8691', icon: 'clock' },
  ]

  const pie = (['olumlu', 'olumsuz', 'kismen', 'tekrar', 'bekliyor'] as TestResult[])
    .map((k) => ({ name: RESULT_LABEL[k], value: stats?.[k === 'bekliyor' ? 'test_bekleyen' : k] ?? 0, color: RESULT_COLOR[k] }))
    .filter((d) => d.value > 0)
  const pieTotal = pie.reduce((n, d) => n + d.value, 0)

  const firstName = profile?.full_name?.trim().split(/\s+/)[0] ?? ''
  const today = new Date().toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const criticalCount = stats?.kritik ?? 0
  const pendingCount = stats?.test_bekleyen ?? 0
  const total = stats?.toplam ?? 0

  return (
    <div className="bento-dashboard">
      <section className="dash-hero">
        <div className="hero-main">
          <span className="hero-date">{today}</span>
          <h1>Merhaba{firstName ? `, ${firstName}` : ''}</h1>
          <p>
            {total
              ? `Laboratuvarda kayıtlı ${total} hammadde var.`
              : 'Henüz hammadde kaydı yok. İlk numuneyi ekleyerek başlayın.'}{' '}
            {criticalCount + pendingCount > 0
              ? 'Bugün ilgilenmeniz gereken kalemler yanda.'
              : 'Bekleyen iş ve kritik stok görünmüyor.'}
          </p>
          <div className="btn-row">
            <Link className="btn btn-accent" to="/qr-okut"><Icon name="qr" size={17} /> QR okut</Link>
            <Link className="btn btn-ghost-light" to="/hammadde-girisi"><Icon name="plus" size={17} /> Hammadde girişi</Link>
          </div>
        </div>

        <div className="hero-side">
          <Link to="/hammaddeler?kritik=1" className={`hero-item ${criticalCount ? 'danger' : 'calm'}`}>
            <span className="hero-ico"><Icon name={criticalCount ? 'alert' : 'check'} size={20} /></span>
            <span className="hero-txt">
              <strong>{criticalCount}</strong>
              <span>{criticalCount ? 'kritik stokta hammadde' : 'kritik stok yok'}</span>
            </span>
          </Link>
          <Link to="/hammaddeler?sonuc=bekliyor" className={`hero-item ${pendingCount ? 'warn' : 'calm'}`}>
            <span className="hero-ico"><Icon name="flask" size={20} /></span>
            <span className="hero-txt">
              <strong>{pendingCount}</strong>
              <span>{pendingCount ? 'test sonucu bekliyor' : 'bekleyen test yok'}</span>
            </span>
          </Link>
        </div>
      </section>

      <section className="kpi-strip" aria-label="Özet">
        {kpis.map((c) => (
          <button key={c.key} className="kpi" onClick={() => nav(c.to)}>
            <span className="kpi-ico" style={{ color: c.color, background: `${c.color}18` }}><Icon name={c.icon} size={18} /></span>
            <span className="kpi-body">
              <span className="kpi-n">{stats?.[c.key] ?? 0}</span>
              <span className="kpi-l">{c.label}</span>
            </span>
          </button>
        ))}
      </section>

      <div className="dash-cols">
        <div className="dash-col">
          <section className="panel">
            <header className="panel-h">
              <h2>Son gelen hammaddeler</h2>
              <Link to="/hammaddeler">Tümünü gör</Link>
            </header>
            <ul className="feed">
              {recent.map((m) => (
                <li key={m.id}>
                  <Link to={`/hammadde/${m.id}`} className="feed-row">
                    <Dot color={m.color} />
                    <span className="feed-main">
                      <strong>{m.name}</strong>
                      <small>{m.supplier} <span className="mono">{m.sample_no}</span></small>
                    </span>
                    <span className="feed-meta">
                      <b>{qty(m.current_stock, m.unit)}</b>
                      <span className="chip">{m.shelf_code}</span>
                    </span>
                  </Link>
                </li>
              ))}
              {!recent.length && <li className="empty"><strong>Henüz kayıt yok</strong>İlk hammadde girişini yapın.</li>}
            </ul>
          </section>

          <section className="panel">
            <header className="panel-h">
              <h2>Son kullanımlar</h2>
              <Link to="/kullanim-testler">Tümünü gör</Link>
            </header>
            <ul className="feed">
              {usages.map((u) => (
                <li key={u.id} className="feed-row static">
                  <span className="avatar sm" aria-hidden>{(u.profiles?.full_name ?? '?').trim().charAt(0).toLocaleUpperCase('tr-TR')}</span>
                  <span className="feed-main">
                    <strong>{u.materials?.name}</strong>
                    <small>{u.profiles?.full_name ?? '-'}</small>
                  </span>
                  <span className="feed-meta">
                    <b>{qty(u.quantity, u.unit)}</b>
                    <small>{dt(u.created_at)}</small>
                  </span>
                </li>
              ))}
              {!usages.length && <li className="empty"><strong>Kullanım kaydı yok</strong>QR okutup ilk kullanımı girin.</li>}
            </ul>
          </section>
        </div>

        <div className="dash-col">
          <section className="panel">
            <header className="panel-h"><h2>Kritik stoklar</h2></header>
            <ul className="feed">
              {critical.map((m) => {
                const { pct } = stockMeter(Number(m.current_stock), Number(m.initial_quantity), Number(m.min_stock))
                return (
                  <li key={m.id}>
                    <Link to={`/hammadde/${m.id}`} className="feed-row stacked">
                      <span className="feed-line">
                        <span className="feed-main"><strong>{m.name}</strong><small>Raf <span className="chip">{m.shelf_code}</span></small></span>
                        <span className="feed-meta"><b className="neg">{qty(m.current_stock, m.unit)}</b><small>min. {qty(m.min_stock, m.unit)}</small></span>
                      </span>
                      <span className="mat-meter slim"><span className="mat-meter-fill" style={{ width: `${pct}%` }} /></span>
                    </Link>
                  </li>
                )
              })}
              {!critical.length && <li className="empty"><strong>Kritik seviyede hammadde yok</strong>Stoklar minimum seviyenin üzerinde.</li>}
            </ul>
          </section>

          <section className="panel">
            <header className="panel-h"><h2>Test sonucu bekleyenler</h2></header>
            <ul className="feed">
              {pending.map((m) => (
                <li key={m.id} className="feed-row static">
                  <Dot color={m.color} />
                  <span className="feed-main">
                    <strong>{m.name}</strong>
                    <small><span className="mono">{m.sample_no}</span> <span>{dt(m.arrival_date, false)}</span></small>
                  </span>
                  <Link className="btn btn-sm" to={`/hammadde/${m.id}`}>Sonuç gir</Link>
                </li>
              ))}
              {!pending.length && <li className="empty"><strong>Bekleyen test yok</strong>Tüm numunelerin sonucu girilmiş.</li>}
            </ul>
          </section>

          <section className="panel">
            <header className="panel-h"><h2>Sonuç dağılımı</h2></header>
            <div className="donut-wrap">
              {pie.length ? (
                <>
                  <div className="donut-chart">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={pie} dataKey="value" nameKey="name" innerRadius={52} outerRadius={80} paddingAngle={2} stroke="none">
                          {pie.map((d) => <Cell key={d.name} fill={d.color} />)}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="donut-center"><b>{pieTotal}</b><span>numune</span></div>
                  </div>
                  <ul className="legend">
                    {pie.map((d) => (
                      <li key={d.name}><i style={{ background: d.color }} />{d.name}<b>{d.value}</b></li>
                    ))}
                  </ul>
                </>
              ) : (
                <div className="empty"><strong>Grafik için veri yok</strong>Test sonuçları girildikçe burada dağılım görünür.</div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
