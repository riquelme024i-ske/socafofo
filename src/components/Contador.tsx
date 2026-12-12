import { useInView, useReducedMotion } from 'motion/react'
import { useEffect, useLayoutEffect, useRef } from 'react'

interface ContadorProps {
  /** Valor final (ex.: 11 segundos). */
  ate: number
  className?: string
  /** Duração da contagem, em segundos. */
  duracao?: number
}

/** Curva "sai rápido, chega devagar" (parecida com cubic-bezier(0.16, 1, 0.3, 1)). */
function suavizar(x: number): number {
  return 1 - Math.pow(1 - x, 4)
}

/**
 * Conta de 00 até o valor quando entra na tela (uma vez só).
 * requestAnimationFrame simples (sem o `animate` do Motion, que pesava no pacote de JS).
 * O texto é escrito direto no nó (sem re-render a cada quadro); o React não controla os filhos do span.
 * O número animado fica aria-hidden: o leitor de tela recebe o valor final pronto.
 * Com movimento reduzido mostra direto o valor final.
 */
export default function Contador({ ate, className = '', duracao = 0.9 }: ContadorProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const jaContou = useRef(false)
  const reduzido = useReducedMotion()
  const visivel = useInView(ref, { once: true, amount: 0.6 })
  const final = String(ate)

  // Valor inicial antes da pintura: "00" (vai contar) ou o final (parado / já contou).
  useLayoutEffect(() => {
    const no = ref.current
    if (!no) return
    no.textContent = reduzido || jaContou.current ? final : '0'.repeat(final.length)
  }, [reduzido, final])

  useEffect(() => {
    const no = ref.current
    if (!no || reduzido || !visivel || jaContou.current) return
    let raf = 0
    let inicio = 0
    const passo = (t: number) => {
      if (!inicio) inicio = t
      const progresso = Math.min(1, (t - inicio) / (duracao * 1000))
      no.textContent = String(Math.round(ate * suavizar(progresso))).padStart(final.length, '0')
      if (progresso < 1) {
        raf = requestAnimationFrame(passo)
      } else {
        jaContou.current = true
        no.textContent = final
      }
    }
    raf = requestAnimationFrame(passo)
    return () => {
      cancelAnimationFrame(raf)
      no.textContent = final
    }
  }, [visivel, reduzido, ate, duracao, final])

  return (
    <>
      {/* .placar: depois de contar, o número "pisca" de vez em quando, como placar de arena (CSS, só opacity). */}
      <span ref={ref} className={`placar placar--forte ${className}`} aria-hidden="true" />
      <span className="sr-only">{final}</span>
    </>
  )
}
