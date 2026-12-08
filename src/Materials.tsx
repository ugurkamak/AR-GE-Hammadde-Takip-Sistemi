import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { dt, exportCsv, qty } from '../lib/helpers'
import { RESULT_LABEL, STATUS_LABEL } from '../lib/constants'
import { ResultBadge, StatusBadge, StockBadge } from '../components/Badges'
import MaterialCard from '../components/MaterialCard'
import Icon from '../components/Icon'
import type { Material } from '../lib/types'
import { useAuth } from '../context/AuthContext'

type SortKey = keyof Material
const FILTERS = [
  { id: 'all', label: 'Tümü' },
  { id: 'depoda', label: 'Depoda' },
  { id: 'kullanimda', label: 'Kullanımda' },
  { id: 'bekliyor', label: 'Test bekliyor' },
  { id: 'olumlu', label: 'Olumlu' },
  { id: 'olumsuz', label: 'Olumsuz' },
  { id: 'kismen', label: 'Kısmen olumlu' },
  { id: 'tekrar', label: 'Tekrar test' },
  { id: 'kullanilmadi', label: 'Kullanılmadı' },
  { id: 'kritik', label: 'Kritik stok' },
  { id: 'bitti', label: 'Stok bitti' },
]

export default function Materials() {
  const [params, setParams] = useSearchParams()
  const nav = useNavigate()
  const { isAdmin } = useAuth()
  const [rows, setRows] = useState<Material[]>([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [view, setViewState] = useState<'cards' | 'table'>(() => {
    try { return localStorage.getItem('materials-view') === 'table' ? 'table' : 'cards' } catch { return 'cards' }
  })
  const setView = (v: 'cards' | 'table') => {
    setViewState(v)
    try { localStorage.setItem('materials-view', v) } catch { /* sessizce geç */ }
  }
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: 'created_at', dir: -1 })

  const active =
    params.get('sonuc') ?? params.get('durum') ?? (params.get('kritik') === '1' ? 'kritik' : 'all')

  useEffect(() => {
    supabase
      .from('materials_view')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        setRows((data as Material[]) ?? [])
        setLoading(false)
      })
  }, [])

  const setFilter = (id: string) => {
    if (id === 'all') return setParams({})
    if (id === 'kritik') return setParams({ kritik: '1' })
    if (['depoda', 'kullanimda', 'bitti'].includes(id)) return setParams({ durum: id })
    setParams({ sonuc: id })
  }

  const matchesFilter = (m: Material, id: string) => {
    if (id === 'all') return true
    if (id === 'kritik') return m.is_critical
    if (id === 'bitti') return m.is_empty
    if (id === 'depoda' || id === 'kullanimda') return m.status === id && !m.is_empty
    return m.test_result === id
  }
  const counts = useMemo(() => {
    const c: Record<string, number> = {}
    FILTERS.forEach((f) => { c[f.id] = rows.filter((m) => matchesFilter(m, f.id)).length })
    return c
  }, [rows])

  const filtered = useMemo(() => {
    const term = q.trim().toLocaleLowerCase('tr')
    let list = rows.filter((m) => {
      if (!term) return true
      return [m.name, m.supplier, m.sample_no, m.lot_no, m.product_code ?? '', m.shelf_code]
        .join(' ')
        .toLocaleLowerCase('tr')
        .includes(term)
    })
    if (active === 'kritik') list = list.filter((m) => m.is_critical)
    else if (active === 'bitti') list = list.filter((m) => m.is_empty)
    else if (['depoda', 'kullanimda'].includes(active)) list = list.filter((m) => m.status === active && !m.is_empty)
    else if (active !== 'all') list = list.filter((m) => m.test_result === active)

    return [...list].sort((a, b) => {
      const av = a[sort.key] as any
      const bv = b[sort.key] as any
      if (av === bv) return 0
      return (av > bv ? 1 : -1) * sort.dir
    })
  }, [rows, q, active, sort])

  const th = (key: SortKey, label: string) => (
    <th
      className="sortable"
      onClick={() => setSort((s) => ({ key, dir: s.key === key && s.dir === 1 ? -1 : 1 }))}
    >
      {label} {sort.key === key ? (sort.dir === 1 ? '↑' : '↓') : ''}
    </th>
  )

  return (
    <div className="bento-materials">
      <div className="page-head">
        <div>
          <h1>Hammadde deposu</h1>
          <p>{filtered.length} kayıt listeleniyor. Numuneyi açmak için karta veya satıra tıklayın.</p>
        </div>
        <div className="btn-row no-print">
          <button
            onClick={() =>
              exportCsv(
                'hammadde-listesi',
                filtered.map((m) => ({
                  'Numune No': m.sample_no,
                  Hammadde: m.name,
                  Firma: m.supplier,
                  'Ürün Kodu': m.product_code ?? '',
                  'Lot No': m.lot_no,
                  'Geliş Tarihi': m.arrival_date,
                  'Mevcut Stok': m.current_stock,
                  Birim: m.unit,
                  'Raf Yeri': m.shelf_code,
                  Durum: STATUS_LABEL[m.status],
                  'Test Sonucu': RESULT_LABEL[m.test_result],
                })),
              )
            }
          >
            CSV indir
          </button>
          <Link className="btn" to="/etiketler">Etiket yazdır</Link>
          {isAdmin && <Link className="btn btn-accent" to="/hammadde-girisi">+ Hammadde girişi</Link>}
        </div>
      </div>

      <section className="inventory-overview" aria-label="Envanter özeti">
        <div className="inventory-overview-heading">
          <div><span className="eyebrow">ENVANTER ÖZETİ</span><h2>Stok görünümü</h2></div>
          <span>Canlı kayıtlar · Supabase</span>
        </div>
        <div className="inventory-stat-grid">
          <article className="inventory-stat inventory-stat-total"><span className="inventory-stat-icon"><Icon name="layers" /></span><div><small>Toplam hammadde</small><strong>{rows.length}</strong><span>Tüm kayıtlar</span></div></article>
          <article className="inventory-stat inventory-stat-critical"><span className="inventory-stat-icon"><Icon name="alert" /></span><div><small>Kritik stok</small><strong>{counts.kritik ?? 0}</strong><span>Minimum seviyede</span></div></article>
          <article className="inventory-stat inventory-stat-pending"><span className="inventory-stat-icon"><Icon name="flask" /></span><div><small>Test bekleyen</small><strong>{counts.bekliyor ?? 0}</strong><span>Sonuç girişi gerekli</span></div></article>
          <article className="inventory-stat inventory-stat-empty"><span className="inventory-stat-icon"><Icon name="box" /></span><div><small>Stok biten</small><strong>{counts.bitti ?? 0}</strong><span>Stokta bulunmuyor</span></div></article>
        </div>
      </section>

      <div className="toolbar mb">
        <div className="search-box">
          <Icon name="search" size={18} />
          <input
            type="search"
            aria-label="Hammadde ara"
            placeholder="Ad, firma, numune, lot, ürün veya raf kodu ile ara"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <div className="view-toggle" role="group" aria-label="Görünüm">
          <button type="button" className={view === 'cards' ? 'active' : ''} onClick={() => setView('cards')} aria-pressed={view === 'cards'}>
            <Icon name="grid" size={16} /> Kartlar
          </button>
          <button type="button" className={view === 'table' ? 'active' : ''} onClick={() => setView('table')} aria-pressed={view === 'table'}>
            <Icon name="list" size={16} /> Tablo
          </button>
        </div>
      </div>

      <div className="chip-filters mb" role="tablist" aria-label="Durum ve test filtresi">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            role="tab"
            aria-selected={active === f.id}
            className={`filter-chip ${active === f.id ? 'active' : ''} ${f.id === 'kritik' && counts[f.id] ? 'warn' : ''}`}
            onClick={() => setFilter(f.id)}
          >
            {f.label}
            <span className="count">{counts[f.id] ?? 0}</span>
          </button>
        ))}
      </div>

      {loading && <div className="card card-b empty">Hammaddeler yükleniyor…</div>}
      {!loading && !filtered.length && (
        <div className="card card-b empty">
          <strong>Aramanızla eşleşen kayıt bulunamadı.</strong>
          Arama kelimesini veya filtreyi değiştirmeyi deneyin.
        </div>
      )}

      <div className={`mat-grid ${view === 'table' ? 'mat-grid-mobile-only' : ''}`}>
        {filtered.map((m) => <MaterialCard key={m.id} m={m} />)}
      </div>

      {view === 'table' && (
      <div className="card material-desktop-table">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {th('sample_no', 'Numune no')}
                {th('name', 'Hammadde')}
                {th('supplier', 'Firma')}
                {th('product_code', 'Ürün kodu')}
                {th('lot_no', 'Lot no')}
                {th('arrival_date', 'Geliş')}
                {th('current_stock', 'Mevcut stok')}
                {th('shelf_code', 'Raf yeri')}
                {th('status', 'Durum')}
                {th('test_result', 'Test sonucu')}
                {th('last_used_at', 'Son kullanım')}
                <th className="no-print">İşlem</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((m) => (
                <tr key={m.id} style={{ cursor: 'pointer' }} onClick={() => nav(`/hammadde/${m.id}`)}>
                  <td className="mono">{m.sample_no}</td>
                  <td><strong>{m.name}</strong></td>
                  <td>{m.supplier}</td>
                  <td>{m.product_code ?? '-'}</td>
                  <td className="mono">{m.lot_no}</td>
                  <td>{dt(m.arrival_date, false)}</td>
                  <td>{qty(m.current_stock, m.unit)} <StockBadge stock={m.current_stock} min={m.min_stock} unit={m.unit} /></td>
                  <td><span className="chip">{m.shelf_code}</span></td>
                  <td><StatusBadge value={m.status} /></td>
                  <td><ResultBadge value={m.test_result} /></td>
                  <td>{m.last_used_at ? dt(m.last_used_at, false) : '-'}</td>
                  <td className="no-print"><Link className="btn btn-sm" to={`/hammadde/${m.id}`} onClick={(e) => e.stopPropagation()}>Aç</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      )}
    </div>
  )
}
