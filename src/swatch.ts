/**
 * Hammadde rengini (serbest metin: "Sarı", "kırmızı oksit"...) bir numune
 * rengine çevirir. Bilinmeyen renkte uydurma renk göstermez; çizgili nötr
 * zemin kullanılır (known=false).
 */
const COLORS: [string[], string][] = [
  [['sarı', 'sari', 'yellow', 'gelb'], '#e8b923'],
  [['turuncu', 'orange'], '#e2762b'],
  [['kırmızı', 'kirmizi', 'red', 'rot'], '#c0392b'],
  [['bordo'], '#7d1f2e'],
  [['pembe', 'pink'], '#d9709a'],
  [['mor', 'violet', 'purple'], '#6b4aa3'],
  [['lacivert', 'navy'], '#1f3a6b'],
  [['mavi', 'blue', 'blau'], '#2b6cb0'],
  [['turkuaz', 'cyan'], '#1ba5b0'],
  [['yeşil', 'yesil', 'green', 'grün'], '#2f8f5b'],
  [['kahve', 'kahverengi', 'brown'], '#7a4b2a'],
  [['bej', 'krem', 'cream', 'beige'], '#d8c7a3'],
  [['altın', 'altin', 'gold'], '#c9a227'],
  [['gümüş', 'gumus', 'silver'], '#aab4bd'],
  [['gri', 'gray', 'grey'], '#8a949d'],
  [['siyah', 'black'], '#1d2229'],
  [['beyaz', 'white', 'weiss'], '#f3f4f1'],
]

export interface Swatch { bg: string; known: boolean; dark: boolean }

export function swatchFor(color?: string | null): Swatch {
  const s = (color ?? '').toLocaleLowerCase('tr-TR')
  for (const [names, hex] of COLORS) {
    if (names.some((n) => s.includes(n))) {
      const r = parseInt(hex.slice(1, 3), 16)
      const g = parseInt(hex.slice(3, 5), 16)
      const b = parseInt(hex.slice(5, 7), 16)
      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255
      return { bg: hex, known: true, dark: lum < 0.6 }
    }
  }
  return { bg: '#dfe5e8', known: false, dark: false }
}

/** Mevcut stoğun ilk miktara oranı (0-100) ve minimum stok işareti. */
export function stockMeter(current: number, initial: number, min: number) {
  const base = initial > 0 ? initial : Math.max(current, min, 1)
  const pct = Math.max(0, Math.min(100, (current / base) * 100))
  const minPct = min > 0 ? Math.max(0, Math.min(100, (min / base) * 100)) : null
  return { pct, minPct }
}
