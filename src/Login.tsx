import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Icon from '../components/Icon'

export default function Login() {
  const { signIn, session } = useAuth()
  const nav = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [showPw, setShowPw] = useState(false)

  useEffect(() => {
    if (session) {
      nav('/', { replace: true })
    }
  }, [session, nav])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setErr('')
    setBusy(true)

    try {
      await signIn(email.trim(), password)
      nav('/', { replace: true })
    } catch (e: any) {
      setErr(e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="login">

      <div className="login-art">
        <div className="login-brand">
          <span className="swatch" aria-hidden />
          <span>
            <strong>AR-GE Hammadde</strong>
            <small>Numune ve stok yönetimi</small>
          </span>
        </div>

        <div className="login-hero">
          <div className="swatches" aria-hidden>
            <i style={{ background: '#e0a526' }} />
            <i style={{ background: '#c0392b' }} />
            <i style={{ background: '#17706e' }} />
            <i style={{ background: '#2b6cb0' }} />
          </div>

          <h1>Depodaki her numunenin izi kayıtlı.</h1>

          <p>
            Firmadan gelen hammadde sisteme girilir, numune numarası ve QR etiketi oluşur,
            rafa yerleşir. Laboratuvarda QR okutulur, kullanılan miktar ve test sonucu
            kaydedilir. Stok hareketten hesaplanır.
          </p>

          <ul className="login-points">
            <li><Icon name="qr" size={18} /> QR etiketle saniyeler içinde numuneye ulaşın</li>
            <li><Icon name="alert" size={18} /> Kritik stok ve bekleyen testler tek bakışta</li>
            <li><Icon name="pin" size={18} /> Raf, kat ve göz bazında depo konumu</li>
          </ul>
        </div>
      </div>

      <div className="login-form">
        <form className="inner" onSubmit={submit}>

          <h2 style={{ marginBottom: 4 }}>
            Giris yap
          </h2>

          <p className="muted small mb">
            Kurum e-posta adresiniz ile giris yapin.
          </p>

          {err && (
            <div className="alert alert-err">
              {err}
            </div>
          )}

          <div className="field">
            <label>
              E-posta <span className="req">*</span>
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <div className="field">
            <label>
              Sifre <span className="req">*</span>
            </label>

            <div className="pw-wrap">
              <input
                type={showPw ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
              <button
                type="button"
                className="pw-toggle"
                onClick={() => setShowPw(!showPw)}
                aria-label={showPw ? 'Şifreyi gizle' : 'Şifreyi göster'}
              >
                <Icon name={showPw ? 'eyeOff' : 'eye'} size={18} />
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn-primary btn-lg"
            disabled={busy}
          >
            {busy ? 'Bekleyin...' : 'Giriş yap'}
          </button>

        </form>
      </div>

    </div>
  )
}
