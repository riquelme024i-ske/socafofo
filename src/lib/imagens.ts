/*
 * Variantes WebP das fotos (em public/img, ao lado do JPG original): 'img/gatti.jpg' -> 'img/gatti-480.webp', 'img/gatti-631.webp'.
 * Cada número é a largura real do arquivo (nunca maior que a foto original). O JPG continua como alternativa.
 * Foto nova ou trocada: gerar as variantes (480 px e até 960 px de largura) e atualizar esta lista.
 */
const VARIANTES_WEBP: Record<string, readonly number[]> = {
  'img/billy.jpg': [480, 666],
  'img/dobrake.jpg': [480, 739],
  'img/gatti.jpg': [480, 631],
  'img/lemmos.jpg': [480, 960],
  'img/renan.jpg': [480, 748],
  'img/riquelme.jpg': [480, 810],
  'img/strickland.jpg': [261],
}

/** srcset WebP da foto (ex.: '/img/gatti-480.webp 480w, /img/gatti-631.webp 631w') ou null se não houver variantes. */
export function srcsetWebp(src: string): string | null {
  const larguras = VARIANTES_WEBP[src]
  if (!larguras?.length) return null
  const base = import.meta.env.BASE_URL + src.replace(/\.jpe?g$/i, '')
  return larguras.map((l) => `${base}-${l}.webp ${l}w`).join(', ')
}
