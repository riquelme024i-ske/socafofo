/*
 * Destaque logo após o hero: "O MAIOR SOCA FOFO · 11 SEGUNDOS".
 * Gerado a partir dos dados: o atleta com tituloEquipe (hoje o Gatti). Sem ele, a seção não aparece.
 */
import { m, useReducedMotion } from 'motion/react'
import { ATLETAS } from '../data/dados'
import { useEntrada } from '../hooks/useEntrada'
import {
  descreverVitoria,
  ehEstrela,
  formatarData,
  idFicha,
  rotuloApelido,
  textosFaixaVazada,
  tituloEquipe,
  vitoriaRelampago,
} from '../lib/regras'
import { TEXTOS } from '../lib/textos'
import Contador from './Contador'
import { CorteAnimado, FaixaVazada, Formas, LetrasEmSequencia } from './grafismos'
import { Adversario, Carimbo, ConteudoVerFicha, FaixaTitulo, FotoTratada } from './pecas'

export default function DestaqueGatti() {
  const reduzido = useReducedMotion()
  const entradaFoto = useEntrada(0, 24)
  const entradaTexto = useEntrada(0.12, 24)
  const atleta = ATLETAS.find(ehEstrela)
  if (!atleta) return null

  const rel = vitoriaRelampago(atleta)
  const titulo = tituloEquipe(atleta)
  const apelido = rotuloApelido(atleta)
  const luta = rel?.luta ?? null

  return (
    <section className="destaque com-malha" id="destaque" aria-labelledby="destaque-titulo">
      <CorteAnimado cor="neon" />
      <FaixaVazada textos={textosFaixaVazada(true)} className="bottom-6" />
      <Formas
        formas={[
          { tipo: 'losango', className: 'top-[14%] right-[4%] size-24 desktop:size-36', vel: 70, giro: 35 },
          { tipo: 'barras', className: 'bottom-[18%] left-[38%] h-24 w-16', vel: 110 },
        ]}
      />
      <div className="container-site grid items-center gap-8 tablet:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] desktop:gap-16">
        <m.div className="relative w-[calc(100%-12px)] max-w-[420px]" {...entradaFoto}>
          <div className="destaque__foto moldura-brilho respira block p-1 shadow-[12px_12px_0_var(--color-roxo)]">
            <FotoTratada foto={atleta.foto} tamanhos="(min-width: 37.5rem) 420px, 100vw" className="aspect-[4/5] w-full" />
          </div>
          {rel && (
            <m.span
              className="absolute -top-3 -left-2 z-[4]"
              initial={reduzido ? false : { scale: 2.2, opacity: 0, rotate: -12 }}
              whileInView={{ scale: 1, opacity: 1, rotate: 0 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ type: 'spring', stiffness: 420, damping: 18, delay: 0.35 }}
            >
              <Carimbo rel={rel} className="static block px-4 py-2 text-[22px] desktop:text-[26px]" />
            </m.span>
          )}
        </m.div>

        <m.div className="flex min-w-0 flex-col items-start gap-3" {...entradaTexto}>
          {titulo && <FaixaTitulo texto={titulo} className="mb-2 text-[clamp(1.25rem,1rem+1.4vw,2rem)]" />}
          <h2
            className="font-display text-[clamp(3rem,1.8rem+6vw,6.5rem)] leading-[0.88] tracking-[0.01em] break-words uppercase"
            id="destaque-titulo"
          >
            <LetrasEmSequencia texto={atleta.nome} atraso={0.15} />
          </h2>
          {apelido && <p className="font-display text-display-s tracking-[0.02em] text-rosa uppercase">{apelido}</p>}
          {rel && (
            <p className="mt-2 flex flex-wrap items-end gap-x-3 font-display leading-[0.8] uppercase">
              <Contador
                ate={rel.segundos}
                className="text-[clamp(7rem,4rem+12vw,13rem)] text-rosa tabular-nums [text-shadow:6px_6px_0_var(--color-roxo)]"
              />
              <span className="pb-[0.35em] text-display-m leading-none">{TEXTOS.impactoSegundos}</span>
            </p>
          )}
          {luta && (
            <p className="rotulo border-l-4 border-rosa pl-3 leading-snug text-texto">
              {[descreverVitoria(luta), luta.evento, formatarData(luta.data)].filter(Boolean).join(' · ')}
            </p>
          )}
          {luta?.adversario && <Adversario nome={luta.adversario} />}
          {atleta.destaque && (
            <p className="mb-2 font-display text-2xl uppercase leading-tight text-rosa desktop:text-3xl">{atleta.destaque}</p>
          )}
          <a className="botao botao--primario" href={`#${idFicha(atleta)}`}>
            <ConteudoVerFicha atleta={atleta} />
          </a>
        </m.div>
      </div>
    </section>
  )
}
