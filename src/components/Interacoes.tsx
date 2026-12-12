/*
 * Interações globais de ponteiro fino (mouse/caneta), só em desktop e sem movimento reduzido:
 *  - efeito magnético leve em .magnetico (botões): o elemento "puxa" alguns px na direção do cursor,
 *    via a propriedade CSS `translate` (variáveis --mag-x / --mag-y escritas pelo CSSOM, permitido pela CSP).
 * O anel que seguia o mouse foi tirado a pedido do dono (deixar o site mais leve).
 * No toque nada disso existe: os estados ficam no :active / :focus-visible do CSS.
 */
import { useReducedMotion } from 'motion/react'
import { useEffect } from 'react'

const FORCA_MAGNETICA = 0.22 // fração da distância ao centro
const MAG_MAX = 8 // px

export default function Interacoes() {
  const reduzido = useReducedMotion() ?? false

  useEffect(() => {
    if (reduzido || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    let magAtual: HTMLElement | null = null

    const soltarMag = () => {
      if (!magAtual) return
      magAtual.style.removeProperty('--mag-x')
      magAtual.style.removeProperty('--mag-y')
      magAtual = null
    }

    const aoMover = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return
      const alvo = e.target instanceof Element ? e.target : null
      const mag = alvo?.closest<HTMLElement>('.botao, .magnetico') ?? null
      if (mag !== magAtual) soltarMag()
      if (mag) {
        magAtual = mag
        const r = mag.getBoundingClientRect()
        const dx = Math.max(-MAG_MAX, Math.min(MAG_MAX, (e.clientX - (r.left + r.width / 2)) * FORCA_MAGNETICA))
        const dy = Math.max(-MAG_MAX, Math.min(MAG_MAX, (e.clientY - (r.top + r.height / 2)) * FORCA_MAGNETICA))
        mag.style.setProperty('--mag-x', `${dx.toFixed(1)}px`)
        mag.style.setProperty('--mag-y', `${dy.toFixed(1)}px`)
      }
    }
    const aoSair = (e: PointerEvent) => {
      if (e.relatedTarget === null) soltarMag()
    }

    const opcoes: AddEventListenerOptions = { passive: true }
    window.addEventListener('pointermove', aoMover, opcoes)
    document.addEventListener('pointerout', aoSair, opcoes)
    return () => {
      soltarMag()
      window.removeEventListener('pointermove', aoMover)
      document.removeEventListener('pointerout', aoSair)
    }
  }, [reduzido])

  return null
}
