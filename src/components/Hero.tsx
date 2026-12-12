/*
 * Hero: foto do líder tratada (à direita no desktop, fundo inteiro no celular), logo em duas linhas
 * com a barra roxa, grito, descrição, botões e o slogan com a seta.
 * Movimento: entrada do logo (SOCA da esquerda, FOFO da direita, barra "cortando"), pulso único do grito,
 * seta que desce 3 vezes e leve parallax da foto ao rolar. Tudo parado com movimento reduzido.
 */
import { m, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { ATLETAS, EQUIPE } from '../data/dados'
import { partesNome } from '../lib/regras'
import { TEXTOS } from '../lib/textos'
import { FotoTratada, Grito } from './pecas'

const SUAVE = [0.22, 1, 0.36, 1] as const

export default function Hero() {
  const reduzido = useReducedMotion()
  const { primeira, resto } = partesNome(EQUIPE.nome)
  const lider = ATLETAS.find((a) => a.id === EQUIPE.lider)
  const { scrollY } = useScroll()
  const fotoY = useTransform(scrollY, [0, 900], [0, 140])
  const fotoEscala = useTransform(scrollY, [0, 900], [1.04, 1.12])

  const entrada = (atraso: number, de: { x?: number; y?: number }) =>
    reduzido
      ? {}
      : {
          initial: { opacity: 0, ...de },
          animate: { opacity: 1, x: 0, y: 0 },
          transition: { duration: 0.6, delay: atraso, ease: SUAVE },
        }

  return (
    <section className="hero" id="topo" aria-labelledby="hero-titulo">
      {lider && (
        <m.div
          className="hero__foto desktop:left-auto desktop:w-[60%] desktop:[mask-image:linear-gradient(90deg,transparent_0%,#000_35%)] largo:w-[58%]"
          style={reduzido ? undefined : { y: fotoY, scale: fotoEscala }}
        >
          <FotoTratada
            className="size-full"
            prioridade
            tamanhos="(min-width: 80rem) 58vw, (min-width: 60rem) 60vw, 100vw"
            foto={{
              ...lider.foto,
              alt: 'Riquelme "Fofo" Andrade, líder da equipe, de perfil na arena, com camisa preta e vermelha',
            }}
          />
        </m.div>
      )}
      <div className="hero__veu desktop:bg-[linear-gradient(0deg,rgb(5_4_7/0.85)_0%,rgb(5_4_7/0)_45%)]" aria-hidden="true" />

      <div className="container-site relative pt-[calc(var(--cabecalho-h)+2rem)] pb-8 desktop:pb-12">
        <m.p className="hero__tarja rotulo mb-6" {...entrada(0.05, { x: -20 })}>
          {TEXTOS.tarjaHero}
        </m.p>

        <h1 className="mb-6 font-display text-display-xl leading-[0.85] uppercase" id="hero-titulo" aria-label={EQUIPE.nome}>
          <span className="relative isolate inline-flex flex-col items-start">
            <m.span className="relative block text-texto" {...entrada(0.12, { x: -40 })}>
              <span className="logo__eco hidden desktop:block" aria-hidden="true">
                {primeira}
              </span>
              {primeira}
            </m.span>
            {resto && (
              <>
                {' '}
                <m.span
                  className="logo__barra"
                  aria-hidden="true"
                  style={{ rotate: -8 }}
                  initial={reduzido ? false : { scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.45, delay: 0.45, ease: SUAVE }}
                />
                <m.span className="relative block text-rosa" {...entrada(0.25, { x: 40 })}>
                  {resto}
                </m.span>
              </>
            )}
          </span>
        </h1>

        <m.p
          className="hero__grito mb-6 desktop:text-[32px]"
          aria-hidden="true"
          style={{ rotate: 3 }}
          initial={reduzido ? false : { opacity: 0, scale: 0.8 }}
          animate={reduzido ? undefined : { opacity: 1, scale: [0.8, 1.06, 1] }}
          transition={{ duration: 0.6, delay: 0.6, ease: 'easeOut' }}
        >
          <Grito />
        </m.p>

        <m.p className="mb-6 max-w-[34ch] text-body-l font-medium text-fumaca" {...entrada(0.7, { y: 12 })}>
          {EQUIPE.descricao}
        </m.p>

        <m.div className="mb-6 flex flex-col gap-3 tablet:flex-row tablet:flex-wrap" {...entrada(0.8, { y: 12 })}>
          <a className="botao botao--primario" href="#atletas">
            {TEXTOS.botaoAtletas}
            <span className="seta" aria-hidden="true">
              →
            </span>
          </a>
          <a className="botao botao--fantasma" href="#fichas">
            {TEXTOS.botaoFichas}
          </a>
        </m.div>

        <p className="micro flex items-center gap-2">
          <span>{EQUIPE.slogan}</span>
          <m.span
            className="inline-block text-xl text-rosa not-italic"
            aria-hidden="true"
            animate={reduzido ? undefined : { y: [0, 6, 0] }}
            transition={{ duration: 1.4, ease: 'easeInOut', repeat: 2, delay: 1.2 }}
          >
            ↓
          </m.span>
        </p>
      </div>
    </section>
  )
}
