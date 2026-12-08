import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { qty, shelfCode } from '../lib/helpers'
import type { Material, WarehouseSection } from '../lib/types'
import Icon from '../components/Icon'

export default function Warehouse() {
  const [sections, setSections] = useState<WarehouseSection[]>([])
  const [rows, setRows] = useState<Material[]>([])
  const [active, setActive] = useState('')
  const [sel, setSel] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    Promise.all([
      supabase.from('warehouse_sections').select('*').order('code'),
      supabase.from('materials_view').select('*'),
    ]).then(([sectionResult, materialResult]) => {
      if (!alive) return
      const list = (sectionResult.data as WarehouseSection[]) ?? []
      setSections(list)
      setActive((current) => current || list[0]?.code || '')
      setRows((materialResult.data as Material[]) ?? [])
      setLoading(false)
    })
    return () => { alive = false }
  }, [])

  const sec = sections.find((s) => s.code === active)
  const byBin = useMemo(() => {
    const map: Record<string, Material[]> = {}
    rows.filter((m) => !m.is_empty).forEach((m) => {
      ;(map[m.shelf_code] ??= []).push(m)
    })
    return map
  }, [rows])

  const selected = sel ? byBin[sel] ?? [] : []
  const totalSlots = sec ? sec.shelf_count * sec.level_count * sec.bin_count : 0
  const occupiedSlots = sec ? Object.keys(byBin).filter((code) => code.startsWith(`${sec.code}-`)).length : 0
  const occupancy = totalSlots ? Math.round((occupiedSlots / totalSlots) * 100) : 0
  const totalOccupied = Object.keys(byBin).length
  const totalCapacity = sections.reduce((sum, s) => sum + s.shelf_count * s.level_count * s.bin_count, 0)

  if (loading) return <div className="spinner">Depo bilgileri yükleniyor…</div>

  return (
    <div className="bento-warehouse">
      <div className="page-head warehouse-head">
        <div>
          <span className="eyebrow">ENVANTER YÖNETİMİ</span>
          <h1>Depo ve raf yönetimi</h1>
          <p>Depo bölümlerini, raf doluluklarını ve numunelerin fiziksel konumlarını tek ekrandan takip edin.</p>
        </div>
        <div className="warehouse-total">
          <span>Toplam kayıtlı numune</span>
          <strong>{rows.filter((m) => !m.is_empty).length}</strong>
          <small>{sections.length} depo bölümü · {totalCapacity} raf gözü</small>
        </div>
      </div>

      <div className="warehouse-overview">
        <div className="warehouse-kpi"><span className="warehouse-kpi-icon"><Icon name="grid" /></span><div><small>Depo bölümü</small><strong>{sections.length}</strong></div></div>
        <div className="warehouse-kpi"><span className="warehouse-kpi-icon"><Icon name="box" /></span><div><small>Dolu raf gözü</small><strong>{totalOccupied}</strong></div></div>
        <div className="warehouse-kpi"><span className="warehouse-kpi-icon"><Icon name="layers" /></span><div><small>Toplam kapasite</small><strong>{totalCapacity}</strong></div></div>
        <div className="warehouse-kpi"><span className="warehouse-kpi-icon"><Icon name="chart" /></span><div><small>Genel doluluk</small><strong>{totalCapacity ? Math.round(totalOccupied / totalCapacity * 100) : 0}%</strong></div></div>
      </div>

      <section className="warehouse-section-picker">
        <div className="warehouse-section-heading"><div><h2>Depo bölümleri</h2><p>Görüntülemek istediğiniz bölümü seçin</p></div><span>{sections.length} bölüm</span></div>
        <div className="warehouse-sections">
          {sections.map((s) => {
            const capacity = s.shelf_count * s.level_count * s.bin_count
            const occupied = Object.keys(byBin).filter((code) => code.startsWith(`${s.code}-`)).length
            return (
              <button key={s.code} className={s.code === active ? 'warehouse-section-card active' : 'warehouse-section-card'} onClick={() => { setActive(s.code); setSel(null) }}>
                <span className="warehouse-section-code">{s.code}</span>
                <strong>{s.name}</strong>
                <span className="warehouse-section-meta">{occupied} / {capacity} göz dolu</span>
                <span className="warehouse-mini-track"><i style={{ width: `${capacity ? occupied / capacity * 100 : 0}%` }} /></span>
              </button>
            )
          })}
        </div>
      </section>

      <div className="warehouse-workspace">
        <section className="card warehouse-rack-card">
          <div className="card-h warehouse-rack-head">
            <div><span className="eyebrow">RAF PLANI</span><h2>{sec?.code} · {sec?.name ?? 'Depo bölümü'}</h2><p>Bir raf gözü seçerek içindeki numuneleri görüntüleyin</p></div>
            <div className="warehouse-occupancy"><strong>{occupancy}%</strong><span>Doluluk</span></div>
          </div>
          <div className="warehouse-progress"><i style={{ width: `${occupancy}%` }} /></div>
          <div className="warehouse-legend"><span><i className="legend-empty" /> Boş göz</span><span><i className="legend-full" /> Dolu göz</span><span><i className="legend-selected" /> Seçili göz</span><b>{occupiedSlots} / {totalSlots} göz</b></div>
          <div className="card-b rack warehouse-rack">
            {sec && Array.from({ length: sec.shelf_count }, (_, i) => i + 1).map((shelf) => (
              <div className="rack-row" key={shelf}>
                <div className="rack-row-title"><span className="rack-symbol"><Icon name="layers" size={16} /></span><h4>RAF {String(shelf).padStart(2, '0')}</h4><small>{Array.from({ length: sec.level_count }, (_, i) => i + 1).reduce((count, level) => count + Array.from({ length: sec.bin_count }, (_, i) => i + 1).filter((bin) => (byBin[shelfCode(sec.code, shelf, level, bin)] ?? []).length > 0).length, 0)} dolu göz</small></div>
                <div className="levels">
                  {Array.from({ length: sec.level_count }, (_, i) => i + 1).map((level) => (
                    <div className="level-row" key={level}>
                      <span className="level-label">KAT {String(level).padStart(2, '0')}</span>
                      <div className="bins">
                        {Array.from({ length: sec.bin_count }, (_, i) => i + 1).map((bin) => {
                          const code = shelfCode(sec.code, shelf, level, bin)
                          const items = byBin[code] ?? []
                          return <button key={bin} className={`bin warehouse-bin ${items.length ? 'full' : ''} ${sel === code ? 'sel' : ''}`} onClick={() => setSel(code)} title={items.map((item) => item.name).join(', ') || 'Boş göz'} aria-pressed={sel === code}>
                            <span>{String(bin).padStart(2, '0')}</span>{items.length > 0 && <small>{items.length} kayıt</small>}
                          </button>
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            {!sections.length && <div className="empty"><strong>Depo bölümü bulunamadı</strong>Depo ayarlarını kontrol edin.</div>}
          </div>
        </section>

        <aside className="card warehouse-selection">
          <div className="card-h"><div><span className="eyebrow">GÖZ DETAYI</span><h2>{sel ?? 'Raf gözü seçin'}</h2></div><span className="warehouse-detail-icon"><Icon name="pin" /></span></div>
          <div className="card-b">
            {!sel && <div className="warehouse-empty-state"><span><Icon name="pin" size={26} /></span><strong>Henüz göz seçilmedi</strong><p>Soldaki raf planında herhangi bir göze tıklayarak numune detaylarını burada görüntüleyebilirsiniz.</p></div>}
            {sel && !selected.length && <div className="warehouse-empty-state"><span><Icon name="box" size={26} /></span><strong>Bu raf gözü boş</strong><p>Bu konumda kayıtlı aktif numune bulunmuyor.</p></div>}
            {selected.length > 0 && <div className="warehouse-selected-summary"><strong>{selected.length} numune</strong><span>Bu konumda kayıtlı</span></div>}
            {selected.map((m) => (
              <div key={m.id} className="warehouse-material">
                <span className="warehouse-material-tag">{m.sample_no}</span>
                <Link to={`/hammadde/${m.id}`}><strong>{m.name}</strong></Link>
                <div className="small muted">{m.supplier} · Lot {m.lot_no}</div>
                <div className="warehouse-material-stock"><span>Mevcut stok</span><strong>{qty(m.current_stock, m.unit)}</strong></div>
              </div>
            ))}
          </div>
        </aside>
      </div>
      <div className="warehouse-footnote">Raf kodu; bölüm – raf – kat – göz sırasıyla okunur. Örnek: A-03-02-04.</div>
    </div>
  )
}
