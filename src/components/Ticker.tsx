/*
 * Faixa de eventos rolando (grito + EQUIPE.agenda + a vitória mais rápida da equipe).
 * Só transform (animação CSS). Pausa no hover/foco e no botão (WCAG 2.2.2).
 * Com movimento reduzido fica parada, quebrando linha, e o botão some.
 */
import { useReducedMotion } from 'motion/react'
import { useState } from 'react'
import { EQUIPE } from '../data/dados'
import { formatarData, metodoCurto, nomeCurto, vitoriaMaisRapida } from '../lib/regras'
import { TEXTOS } from '../lib/textos'
import { Grito } from './pecas'

interface Item {
  chave: string
  texto: string | null
  destaque?: boolean
}

function montarItens(): Item[] {
  const melhor = vitoriaMaisRapida()
  const relampago: Item | null = melhor
    ? {
        chave: 'relampago',
        texto: `${nomeCurto(melhor.atleta)}: ${metodoCurto(melhor.rel.luta.metodo)} em ${melhor.rel.segundos} segundos`,
        destaque: true,
      }
    : null

  const itens: Item[] = [{ chave: 'grito', texto: null }]
  let relampagoPosto = false
  for (const ev of EQUIPE.agenda) {
    itens.push({ chave: ev.evento, texto: `${ev.evento} · ${formatarData(ev.data) ?? TEXTOS.emBreve.toLowerCase()}` })
    // O destaque entra logo depois do evento em que aconteceu.
    if (relampago && !relampagoPosto && melhor && ev.evento === melhor.rel.luta.evento) {
      itens.push(relampago)
      relampagoPosto = true
    }
  }
  if (relampago && !relampagoPosto) itens.push(relampago)
  return itens
}

const ITENS = montarItens()

function Trilho({ copia = false }: { copia?: boolean }) {
  return (
    <ul className={`ticker__trilho ${copia ? 'ticker__trilho--copia' : ''}`} aria-hidden={copia || undefined}>
      {ITENS.map((item) => (
        <li key={item.chave} className={`ticker__item ${item.destaque ? 'ticker__item--destaque' : ''}`}>
          {item.texto ?? <Grito />}
        </li>
      ))}
    </ul>
  )
}

export default function Ticker() {
  const reduzido = useReducedMotion()
  const [pausado, setPausado] = useState(false)

  return (
    <div
      className={`ticker relative z-[3] overflow-hidden pt-4 pb-8${pausado ? ' ticker--pausado' : ''}`}
      role="region"
      aria-label="Agenda de eventos"
    >
      <div className="ticker__faixa">
        <Trilho />
        <Trilho copia />
      </div>
      {!reduzido && (
        <button
          type="button"
          className={`absolute top-[calc(1rem-2px)] right-[var(--margem)] z-[1] inline-flex size-11 -rotate-2 items-center justify-center rounded-[2px] border-2 border-rosa text-sm leading-none transition-colors ${
            pausado ? 'bg-rosa text-preto' : 'bg-preto text-texto'
          }`}
          aria-pressed={pausado}
          onClick={() => setPausado((p) => !p)}
        >
          <span aria-hidden="true">{pausado ? '▶︎' : '❚❚'}</span>
          <span className="sr-only">{TEXTOS.pausar}</span>
        </button>
      )}
    </div>
  )
}
