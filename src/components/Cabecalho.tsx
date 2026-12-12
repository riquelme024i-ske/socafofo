/*
 * Cabecalho fixo. Desktop (>= 960 px): links em linha, com sublinhado na seção visível.
 * Celular: botão 44 x 44 que abre um painel de tela cheia (Roxo Noite), com:
 *  - aria-expanded / aria-controls, rótulo "Abrir menu" / "Fechar menu";
 *  - foco no primeiro link ao abrir e de volta no botão ao fechar; Esc fecha;
 *  - rolagem travada e o resto da página inerte (o App aplica `inert` no main e no rodapé).
 */
import { AnimatePresence, m, useReducedMotion } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { EQUIPE } from '../data/dados'
import { TEXTOS } from '../lib/textos'
import { Marca } from './pecas'

const DESKTOP = '(min-width: 60rem)'

const LINKS = [
  { secao: 'atletas', rotulo: 'Atletas' },
  { secao: 'fichas', rotulo: 'Fichas' },
  { secao: 'midia', rotulo: 'Repórter' },
] as const

interface CabecalhoProps {
  aberto: boolean
  aoMudar: (aberto: boolean) => void
}

/** Marca no menu (aria-current) a seção que está no meio da tela. */
function useSecaoAtiva(): string | null {
  const [ativa, setAtiva] = useState<string | null>(null)
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entradas) => {
        for (const entrada of entradas) {
          if (entrada.isIntersecting) setAtiva(entrada.target.id)
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    for (const { secao } of LINKS) {
      const alvo = document.getElementById(secao)
      if (alvo) obs.observe(alvo)
    }
    return () => obs.disconnect()
  }, [])
  return ativa
}

/**
 * Trava/libera a rolagem da página. Imperativo de propósito: ao clicar num link do menu,
 * a rolagem precisa voltar ANTES do navegador pular para a âncora (ação padrão do clique).
 */
function useTravaRolagem() {
  const salva = useRef(0)
  const travada = useRef(false)

  const travar = useCallback(() => {
    if (travada.current) return
    travada.current = true
    salva.current = window.scrollY
    document.body.style.top = `${-salva.current}px`
    document.documentElement.classList.add('rolagem-travada')
  }, [])

  const liberar = useCallback(() => {
    if (!travada.current) return
    travada.current = false
    const raiz = document.documentElement
    raiz.classList.remove('rolagem-travada')
    document.body.style.top = ''
    // Volta ao mesmo ponto sem animação (o html tem scroll-behavior: smooth).
    raiz.classList.add('sem-rolagem-suave')
    window.scrollTo(0, salva.current)
    raiz.classList.remove('sem-rolagem-suave')
  }, [])

  useEffect(() => liberar, [liberar])
  return { travar, liberar }
}

export default function Cabecalho({ aberto, aoMudar }: CabecalhoProps) {
  const reduzido = useReducedMotion()
  const botaoRef = useRef<HTMLButtonElement>(null)
  const painelRef = useRef<HTMLDivElement>(null)
  const ativa = useSecaoAtiva()
  const { travar, liberar } = useTravaRolagem()

  const abrir = () => {
    travar()
    aoMudar(true)
  }

  const fechar = useCallback(
    (devolverFoco: boolean) => {
      liberar()
      aoMudar(false)
      if (devolverFoco) botaoRef.current?.focus()
    },
    [liberar, aoMudar],
  )

  // Aberto: foco no primeiro link e Esc fecha.
  useEffect(() => {
    if (!aberto) return
    painelRef.current?.querySelector('a')?.focus()
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') fechar(true)
    }
    document.addEventListener('keydown', aoTeclar)
    return () => document.removeEventListener('keydown', aoTeclar)
  }, [aberto, fechar])

  // Passou para o desktop com o menu aberto: fecha.
  useEffect(() => {
    const mq = window.matchMedia(DESKTOP)
    const aoMudarMidia = () => {
      if (mq.matches) fechar(false)
    }
    mq.addEventListener('change', aoMudarMidia)
    return () => mq.removeEventListener('change', aoMudarMidia)
  }, [fechar])

  const duracao = reduzido ? 0 : 0.2

  return (
    <header className="cabecalho">
      <div className="container-site flex h-full items-center justify-between gap-4">
        <a
          className="inline-flex min-h-11 items-center font-display text-[22px] leading-none tracking-[0.01em] whitespace-nowrap no-underline"
          href="#topo"
          /* O nome acessível começa pelo texto visível (WCAG 2.5.3, "rótulo no nome"). */
          aria-label={`${EQUIPE.nome}, voltar ao topo`}
          onClick={() => aberto && fechar(false)}
        >
          <Marca />
        </a>

        <nav aria-label="Principal">
          {/* Desktop */}
          <ul className="hidden gap-8 desktop:flex">
            {LINKS.map(({ secao, rotulo }) => (
              <li key={secao}>
                <a
                  className="cabecalho__link-desktop"
                  href={`#${secao}`}
                  aria-current={ativa === secao ? 'true' : undefined}
                >
                  {rotulo}
                </a>
              </li>
            ))}
          </ul>

          {/* Celular */}
          <button
            ref={botaoRef}
            type="button"
            className="relative z-[2] inline-flex size-11 flex-col items-end justify-center gap-1.5 p-2.5 desktop:hidden"
            aria-expanded={aberto}
            aria-controls="menu-principal"
            onClick={() => (aberto ? fechar(true) : abrir())}
          >
            <span className="sr-only">{aberto ? TEXTOS.fecharMenu : TEXTOS.abrirMenu}</span>
            <m.span
              aria-hidden="true"
              className="block h-[3px] w-6 bg-texto"
              animate={aberto ? { y: 9, rotate: 45 } : { y: 0, rotate: 0 }}
              transition={{ duration: duracao }}
            />
            <m.span
              aria-hidden="true"
              className="block h-[3px] w-3.5 origin-right bg-rosa"
              animate={{ opacity: aberto ? 0 : 1, scaleX: aberto ? 0 : 1 }}
              transition={{ duration: duracao }}
            />
            <m.span
              aria-hidden="true"
              className="block h-[3px] w-6 bg-texto"
              animate={aberto ? { y: -9, rotate: -45 } : { y: 0, rotate: 0 }}
              transition={{ duration: duracao }}
            />
          </button>

          <div id="menu-principal" ref={painelRef} className="desktop:hidden">
            <AnimatePresence>
              {aberto && (
                <m.div
                  key="painel"
                  className="fixed inset-x-0 top-[var(--cabecalho-h)] bottom-0 z-[1] flex flex-col justify-between gap-8 overflow-y-auto overscroll-contain bg-roxo-noite px-[var(--margem)] pt-8 pb-[max(2rem,env(safe-area-inset-bottom))]"
                  initial={reduzido ? false : { opacity: 0, y: -16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduzido ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: -12 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                >
                  <ul className="flex flex-col">
                    {LINKS.map(({ secao, rotulo }, i) => (
                      <m.li
                        key={secao}
                        initial={reduzido ? false : { opacity: 0, x: -24 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: reduzido ? 0 : 0.05 + i * 0.06, duration: 0.25 }}
                      >
                        <a
                          className="flex min-h-14 items-center py-2 font-display text-display-l leading-none tracking-[0.01em] text-texto uppercase no-underline hover:text-rosa"
                          href={`#${secao}`}
                          onClick={() => fechar(false)}
                        >
                          {rotulo}
                        </a>
                      </m.li>
                    ))}
                  </ul>
                  <p className="micro">{TEXTOS.piadaMenu}</p>
                </m.div>
              )}
            </AnimatePresence>
          </div>
        </nav>
      </div>
    </header>
  )
}
