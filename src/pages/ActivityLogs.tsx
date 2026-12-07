import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { dt } from '../lib/helpers'
import type { ActivityLog } from '../lib/types'

export default function ActivityLogs() {
  const [logs, setLogs] = useState<ActivityLog[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')

  useEffect(() => {
    let alive = true
    supabase.from('activity_logs').select('*').order('created_at', { ascending: false }).limit(200)
      .then(({ data }) => {
        if (!alive) return
        setLogs((data as ActivityLog[]) ?? [])
        setLoading(false)
      })
    return () => { alive = false }
  }, [])

  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase('tr-TR')
    if (!term) return logs
    return logs.filter((log) => [log.action, log.sample_no, log.user_name, log.detail].filter(Boolean).join(' ').toLocaleLowerCase('tr-TR').includes(term))
  }, [logs, query])

  return (
    <>
      <div className="page-head activity-head">
        <div><span className="eyebrow">SİSTEM KAYITLARI</span><h1>Son işlemler</h1><p>Hammadde, stok, kullanım ve test süreçlerinde gerçekleşen son hareketleri takip edin.</p></div>
        <Link className="btn" to="/">← Ana sayfaya dön</Link>
      </div>
      <section className="card activity-card">
        <div className="activity-toolbar">
          <div><strong>İşlem geçmişi</strong><span>{filtered.length} kayıt listeleniyor</span></div>
          <input aria-label="İşlem geçmişinde ara" placeholder="İşlem, numune veya kullanıcı ara…" value={query} onChange={(event) => setQuery(event.target.value)} />
        </div>
        <div className="card-b">
          {loading && <div className="spinner">İşlem kayıtları yükleniyor…</div>}
          {!loading && !filtered.length && <div className="empty"><strong>Kayıt bulunamadı</strong>{query ? 'Arama kriterinizi değiştirin.' : 'Henüz sistem işlemi kaydedilmemiş.'}</div>}
          {!loading && !!filtered.length && <ul className="timeline activity-timeline">
            {filtered.map((log) => <li key={log.id}>
              <div className="activity-event-top"><span className="activity-date">{dt(log.created_at)}</span><span className="activity-user">{log.user_name ?? 'Kullanıcı bilgisi yok'}</span></div>
              <strong>{log.action}{log.sample_no ? ` · ${log.sample_no}` : ''}</strong>
              {log.detail && <p>{log.detail}</p>}
            </li>)}
          </ul>}
        </div>
      </section>
    </>
  )
}
