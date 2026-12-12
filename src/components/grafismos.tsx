/*
 * Grafismos (pedido do dono, 2ª rodada: "mais design gráfico, mais dinâmico mesmo sem mouse"):
 *  - LetrasEmSequencia: título com as letras entrando uma a uma (o leitor de tela lê a frase inteira);
 *  - FaixaVazada: texto gigante vazado passando atrás da seção (marquee em CSS, só transform);
 *  - Formas: losangos, barras diagonais e linhas de corte com parallax ao rolar;
 *  - CorteAnimado: o recorte diagonal do topo da seção "risca" a tela quando ela aparece.
 * Tudo decorativo (aria-hidden), só transform/opacity, parado com prefers-reduced-motion.
 */
import { m, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react'
import { Fragment, useRef } from 'react'
import { TextoOculto } from './pecas'

const SUAVE = [0.22, 1, 0.36, 1] as const

/** Letras entrando em sequência (deslizam de baixo, girando de leve). Palavras não quebram no meio. */
export function LetrasEmSequencia({ texto, atraso = 0 }: { texto: string; atraso?: number }) {
  const reduzido = useReducedMotion()
  if (reduzido) return <>{texto}</>
  const palavras = texto.split(' ')
  let n = 0
  return (
    <>
      <TextoOculto>{texto}</TextoOculto>
      <m.span
        aria-hidden="true"
        className="letras"
        initial="fora"
        whileInView="dentro"
        viewport={{ once: true, amount: 0.6 }}
        transition={{ staggerChildren: 0.035, delayChildren: atraso }}
      >
        {palavras.map((palavra, i) => (
          <Fragment key={i}>
            {/* o espaço fica FORA da palavra (inline-block): dentro dela, o espaço do fim some */}
            {i > 0 && ' '}
            <span className="letras__palavra">
            {Array.from(palavra).map((letra, j) => {
              n += 1
              return (
                <m.span
                  key={j}
                  className="letras__letra"
                  variants={{
                    fora: { y: '0.9em', opacity: 0, rotate: n % 2 ? 8 : -8 },
                    dentro: { y: 0, opacity: 1, rotate: 0, transition: { duration: 0.5, ease: SUAVE } },
                  }}
                >
                  {letra}
                </m.span>
              )
            })}
            </span>
          </Fragment>
        ))}
      </m.span>
    </>
  )
}

/** Texto gigante vazado rolando atrás da seção. `inverso` roda para o outro lado. */
export function FaixaVazada({ textos, inverso = false, className = '' }: { textos: string[]; inverso?: boolean; className?: string }) {
  const trilho = (copia: boolean) => (
    <span className="faixa-vazada__trilho" aria-hidden={copia || undefined}>
      {textos.map((t, i) => (
        <span key={i} className={`faixa-vazada__item ${i % 2 ? 'faixa-vazada__item--cheio' : ''}`}>
          {t}
        </span>
      ))}
    </span>
  )
  return (
    <div className={`faixa-vazada ${inverso ? 'faixa-vazada--inversa' : ''} ${className}`} aria-hidden="true">
      <div className="faixa-vazada__faixa">
        {trilho(false)}
        {trilho(true)}
      </div>
    </div>
  )
}

type Forma = 'losango' | 'barras' | 'corte' | 'losango-cheio' | 'cruz'

interface FormaPos {
  tipo: Forma
  /** classes de posição/tamanho (Tailwind) */
  className: string
  /** velocidade de parallax: px de deslocamento por "tela" rolada (negativo sobe) */
  vel: number
  giro?: number
}

function UmaForma({ f, progresso }: { f: FormaPos; progresso: MotionValue<number> }) {
  const y = useTransform(progresso, [0, 1], [f.vel, -f.vel])
  const rotate = useTransform(progresso, [0, 1], [-(f.giro ?? 0), f.giro ?? 0])
  return <m.span className={`forma forma--${f.tipo} ${f.className}`} style={{ y, rotate }} />
}

/** Formas gráficas soltas com parallax (posição absoluta dentro da seção, que precisa ser `relative`). */
export function Formas({ formas }: { formas: FormaPos[] }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduzido = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  return (
    <div ref={ref} className="formas" aria-hidden="true">
      {formas.map((f, i) =>
        reduzido ? (
          <span key={i} className={`forma forma--${f.tipo} ${f.className}`} />
        ) : (
          <UmaForma key={i} f={f} progresso={scrollYProgress} />
        ),
      )}
    </div>
  )
}

/** Faixa rosa que "corta" a diagonal do topo da seção quando ela entra na tela, com um brilho correndo. */
export function CorteAnimado({ cor = 'rosa' }: { cor?: 'rosa' | 'neon' }) {
  const reduzido = useReducedMotion()
  return (
    <m.span
      className={`corte-animado corte-animado--${cor}`}
      aria-hidden="true"
      initial={reduzido ? false : { scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.9, ease: SUAVE }}
    >
      <span className="corte-animado__brilho" />
    </m.span>
  )
}
