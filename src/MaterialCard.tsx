import { Link } from 'react-router-dom'
import { ResultBadge, StatusBadge } from './Badges'
import { dt, qty } from '../lib/helpers'
import { stockMeter, swatchFor } from '../lib/swatch'
import type { Material } from '../lib/types'

export default function MaterialCard({ m }: { m: Material }) {
  const sw = swatchFor(m.color)
  const { pct, minPct } = stockMeter(Number(m.current_stock), Number(m.initial_quantity), Number(m.min_stock))
  const level = m.is_empty ? 'empty' : m.is_critical ? 'critical' : 'ok'

  return (
    <Link className={`mat-card lvl-${level}`} to={`/hammadde/${m.id}`}>
      <div className={`mat-swatch ${sw.known ? '' : 'unknown'} ${sw.dark ? 'on-dark' : ''}`} style={sw.known ? { background: sw.bg } : undefined}>
        <span className="mat-sample mono">{m.sample_no}</span>
        {m.color && <span className="mat-color">{m.color}</span>}
      </div>

      <div className="mat-body">
        <h3 className="mat-name">{m.name}</h3>
        <div className="mat-supplier">{m.supplier}</div>

        <div className="mat-stock">
          <div className="mat-stock-top">
            <span className="mat-stock-val">{qty(m.current_stock, m.unit)}</span>
            <span className="mat-stock-note">
              {m.is_empty ? 'Stok bitti' : m.is_critical ? 'Kritik seviye' : m.min_stock > 0 ? `Min. ${qty(m.min_stock, m.unit)}` : ''}
            </span>
          </div>
          <div className="mat-meter" role="img" aria-label={`Stok doluluğu yüzde ${Math.round(pct)}`}>
            <span className="mat-meter-fill" style={{ width: `${pct}%` }} />
            {minPct !== null && <span className="mat-meter-min" style={{ left: `${minPct}%` }} />}
          </div>
        </div>

        <dl className="mat-facts">
          <div><dt>Raf</dt><dd><span className="chip">{m.shelf_code || '-'}</span></dd></div>
          <div><dt>Lot</dt><dd className="mono">{m.lot_no || '-'}</dd></div>
          <div><dt>Geliş</dt><dd>{dt(m.arrival_date, false)}</dd></div>
        </dl>

        <div className="mat-tags">
          <StatusBadge value={m.status} />
          <ResultBadge value={m.test_result} />
        </div>
      </div>
    </Link>
  )
}
