/*
 * Interações globais de ponteiro fino (mouse/caneta), só em desktop e sem movimento reduzido:
 *  - cursor customizado: um anel que segue o mouse com mola e cresce sobre o que é clicável.
 *    É só um complemento: o cursor nativo continua aparecendo e funcionando (acessibilidade).
 *  - efeito magnético leve em .magnetico (botões): o elemento "puxa" alguns px na direção do cursor,
 *    via a propriedade CSS `translate` (variáveis --mag-x / --mag-y escritas pelo CSSOM, permitido pela CSP).
 * No toque nada disso existe: os estados ficam no :active / :focus-visible do CSS.
 */
import { m, useMotionValue, useReducedMotion, useSpring } from 'motion/react'
import { useEffect, useState } from 'react'

const CLICAVEL = 'a, button, [role="button"], summary, label[for]'
const FORCA_MAGNETICA = 0.22 // fração da distância ao centro
const MAG_MAX = 8 // px

export default function Interacoes() {
  const reduzido = useReducedMotion() ?? false
  const [fino, setFino] = useState(false)
  const [visivel, setVisivel] = useState(false)
  const [sobre, setSobre] = useState(false)
  const [pressionado, setPressionado] = useState(false)

  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const sx = useSpring(x, { stiffness: 520, damping: 38, mass: 0.6 })
  const sy = useSpring(y, { stiffness: 520, damping: 38, mass: 0.6 })

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)')
    const atualizar = () => setFino(mq.matches)
    atualizar()
    mq.addEventListener('change', atualizar)
    return () => mq.removeEventListener('change', atualizar)
  }, [])

  useEffect(() => {
    if (!fino || reduzido) return
    let magAtual: HTMLElement | null = null
    let clicavelAtual: Element | null = null

    const soltarMag = () => {
      if (!magAtual) return
      magAtual.style.removeProperty('--mag-x')
      magAtual.style.removeProperty('--mag-y')
      magAtual = null
    }

    const aoMover = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return
      x.set(e.clientX)
      y.set(e.clientY)
      setVisivel(true)
      const alvo = e.target instanceof Element ? e.target : null
      const clicavel = alvo?.closest(CLICAVEL) ?? null
      if (clicavel !== clicavelAtual) {
        clicavelAtual = clicavel
        setSobre(!!clicavel)
      }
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
      if (e.relatedTarget === null) {
        setVisivel(false)
        soltarMag()
      }
    }
    const aoApertar = () => setPressionado(true)
    const aoSoltar = () => setPressionado(false)

    const opcoes: AddEventListenerOptions = { passive: true }
    window.addEventListener('pointermove', aoMover, opcoes)
    window.addEventListener('pointerdown', aoApertar, opcoes)
    window.addEventListener('pointerup', aoSoltar, opcoes)
    document.addEventListener('pointerout', aoSair, opcoes)
    return () => {
      soltarMag()
      window.removeEventListener('pointermove', aoMover)
      window.removeEventListener('pointerdown', aoApertar)
      window.removeEventListener('pointerup', aoSoltar)
      document.removeEventListener('pointerout', aoSair)
    }
  }, [fino, reduzido, x, y])

  if (!fino || reduzido) return null

  return (
    <m.div className="cursor-anel" aria-hidden="true" style={{ x: sx, y: sy }}>
      <m.span
        className={`cursor-anel__aro ${sobre ? 'cursor-anel__aro--sobre' : ''}`}
        initial={false}
        animate={{ scale: pressionado ? 0.7 : sobre ? 1.9 : 1, opacity: visivel ? 1 : 0 }}
        transition={{ type: 'spring', stiffness: 380, damping: 26 }}
      />
    </m.div>
  )
}
