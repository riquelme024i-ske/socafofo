import { useReducedMotion, type MotionProps } from 'motion/react'

/**
 * Entrada ao rolar (uma vez só): deslize de 16 px + fade, só transform/opacity.
 * Com prefers-reduced-motion devolve {} (o elemento já aparece pronto).
 */
export function useEntrada(atraso = 0, deslocamento = 16): MotionProps {
  const reduzido = useReducedMotion()
  if (reduzido) return {}
  return {
    initial: { opacity: 0, y: deslocamento },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '0px 0px -8% 0px', amount: 0.05 },
    transition: { duration: 0.45, delay: atraso, ease: [0.22, 1, 0.36, 1] },
  }
}
