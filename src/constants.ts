import type { MovementType, Status, TestResult } from './types'

export const STATUS_LABEL: Record<Status, string> = {
  depoda: 'Depoda',
  kullanimda: 'Kullanımda',
  bitti: 'Bitti',
}

export const RESULT_LABEL: Record<TestResult, string> = {
  bekliyor: 'Test bekliyor',
  olumlu: 'Olumlu',
  olumsuz: 'Olumsuz',
  kismen: 'Kismen olumlu',
  tekrar: 'Tekrar test edilecek',
  kullanilmadi: 'Kullanılmadı',
}

export const RESULT_COLOR: Record<TestResult, string> = {
  bekliyor: '#b58105',
  olumlu: '#2f8f5b',
  olumsuz: '#c0392b',
  kismen: '#d9772b',
  tekrar: '#2b6cb0',
  kullanilmadi: '#7a8691',
}

export const MOVEMENT_LABEL: Record<MovementType, string> = {
  giris: 'Giriş',
  kullanim: 'Kullanım',
  iade: 'İade',
  duzeltme: 'Düzeltme',
  fire: 'Fire',
  transfer: 'Transfer',
  bitis: 'Bitiş',
}

export const NOT_USED_REASONS: Record<string, string> = {
  uygun_degil: 'Uygun bulunmadı',
  ihtiyac_yok: 'İhtiyaç kalmadı',
  yanlis_numune: 'Yanlış numune',
  ertelendi: 'Test ertelendi',
  diger: 'Diğer',
}

export const UNITS = ['kg', 'g', 'L', 'ml', 'adet']

export const FILE_CATEGORIES = ['TDS', 'SDS', 'COA', 'Teknik doküman', 'Fotoğraf', 'Excel', 'PDF', 'Diğer']
