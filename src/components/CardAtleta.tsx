/*
 * Card de atleta da grade "O card". O card inteiro é um link para a ficha.
 * Variantes: líder (Riquelme, "main event", maior) e estrela (Gatti, moldura com brilho girando).
 * Movimento: entrada ao rolar (uma vez) e, com mouse, leve tilt 3D + brilho que segue o cursor.
 */
import { m, useMotionValue, useReducedMotion, useSpring } from 'motion/react'
import { useRef, type PointerEvent } from 'react'
import type { Atleta } from '../data/dados'
import { useEntrada } from '../hooks/useEntrada'
import {
  ehEstrela,
  formatarAltura,
  formatarLocal,
  formatarRound,
  idFicha,
  metodoCurto,
  numerosCartel,
  rotuloApelido,
  tituloEquipe,
  ultimaLutaConfirmada,
  vitoriaRelampago,
} from '../lib/regras'
import { TEXTOS } from '../lib/textos'
import { Carimbo, ConteudoVerFicha, FaixaTitulo, FotoTratada, Selo, TextoOculto } from './pecas'

const INCLINACAO_MAX = 9 // graus

/** Estilo principal + resultado da última luta, visíveis sem abrir a ficha. */
function ResumoCard({ atleta }: { atleta: Atleta }) {
  const estilo = atleta.estilos[0] ?? null
  const ultima = ultimaLutaConfirmada(atleta)
  const detalhe = ultima ? [metodoCurto(ultima.metodo), formatarRound(ultima.round)].filter(Boolean).join(' ') : ''
  return (
    <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-2">
      {estilo && (
        <span className="etiqueta etiqueta--base min-h-[26px]">
          <TextoOculto>{TEXTOS.estiloPrincipal}</TextoOculto>
          {estilo}
        </span>
      )}
      {/* Sem luta registrada: nada de selo "EM BREVE", que pareceria luta marcada. */}
      {(ultima || atleta.lutas.some((l) => l.resultado === 'pendente')) && (
        <span className="inline-flex items-center gap-2">
          <TextoOculto>{TEXTOS.ultimaLuta}</TextoOculto>
          <Selo resultado={ultima ? ultima.resultado : 'pendente'} pequeno />
          {detalhe && <span className="rotulo leading-tight text-texto">{detalhe}</span>}
        </span>
      )}
    </span>
  )
}

interface CardAtletaProps {
  atleta: Atleta
  indice: number
}

export default function CardAtleta({ atleta, indice }: CardAtletaProps) {
  const reduzido = useReducedMotion()
  const entrada = useEntrada(Math.min(indice, 5) * 0.07, 24)
  const linkRef = useRef<HTMLAnchorElement>(null)

  const inclX = useMotionValue(0)
  const inclY = useMotionValue(0)
  const rotateX = useSpring(inclX, { stiffness: 220, damping: 20 })
  const rotateY = useSpring(inclY, { stiffness: 220, damping: 20 })

  const estrela = ehEstrela(atleta)
  const lider = atleta.lider
  const local = formatarLocal(atleta.cidade, atleta.uf)
  const localTexto = [local ? local.replace(' / ', '/') : null, formatarAltura(atleta.alturaCm)].filter(Boolean).join(' · ')
  const apelido = rotuloApelido(atleta)
  const rel = vitoriaRelampago(atleta)
  const titulo = tituloEquipe(atleta)

  const aoMover = (e: PointerEvent<HTMLLIElement>) => {
    if (reduzido || e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width
    const py = (e.clientY - r.top) / r.height
    inclY.set((px - 0.5) * 2 * INCLINACAO_MAX)
    inclX.set(-(py - 0.5) * 2 * INCLINACAO_MAX)
    // brilho rosa sob o cursor (CSSOM: permitido pela CSP)
    linkRef.current?.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`)
    linkRef.current?.style.setProperty('--my', `${(py * 100).toFixed(1)}%`)
  }
  const aoSair = () => {
    inclX.set(0)
    inclY.set(0)
  }

  // Grade (design.md 5.4): celular 1 coluna; tablet 2 colunas (líder e estrela em largura total);
  // desktop 12 colunas (estrela 7 x 2 linhas, líder 5 x 2 linhas, demais 6); largo: demais 3.
  // O Gatti (estrela) é o maior card: regra do dono ("O MAIOR SOCA FOFO", com destaque).
  const colunas = estrela
    ? 'tablet:col-span-2 desktop:col-span-7 desktop:row-span-2'
    : lider
      ? 'tablet:col-span-2 desktop:col-span-5 desktop:row-span-2'
      : 'desktop:col-span-6 largo:col-span-3'
  const proporcao = estrela
    ? 'aspect-[4/5] tablet:aspect-[16/10] desktop:aspect-auto'
    : lider
      ? 'aspect-[3/4] tablet:aspect-[16/10] desktop:aspect-[2/3]'
      : 'aspect-[4/5] desktop:aspect-[4/3] largo:aspect-[4/5]'
  // Largura aproximada da foto em cada ponto de quebra (container de até 1200 px), para o srcset WebP.
  const tamanhosFoto = estrela
    ? '(min-width: 60rem) 700px, 100vw'
    : lider
      ? '(min-width: 60rem) 500px, 100vw'
      : '(min-width: 80rem) 300px, (min-width: 60rem) 600px, (min-width: 37.5rem) 50vw, 100vw'
  const tamanhoNome = estrela
    ? 'text-[clamp(2.25rem,1.5rem+2vw,3.25rem)]'
    : lider
      ? 'desktop:text-display-l'
      : ''

  const link = (
    <a ref={linkRef} className={`card-atleta__link ${proporcao}`} href={`#${idFicha(atleta)}`}>
      {/* Foto decorativa no card: o alt descritivo fica na ficha. */}
      <FotoTratada
        foto={atleta.foto}
        decorativa
        baixa={atleta.foto.largura < 400}
        tamanhos={tamanhosFoto}
        className="absolute inset-0"
      />
      <span className="card-atleta__tinta" aria-hidden="true" />
      <span className="card-atleta__faixa" aria-hidden="true" />
      <span className="card-atleta__brilho" aria-hidden="true" />
      <span className="card-atleta__borda" aria-hidden="true" />
      {rel && <Carimbo rel={rel} />}
      {atleta.cartel ? (
        <span className="card-atleta__cartel">
          <TextoOculto>Cartel </TextoOculto>
          <span className="placar">{numerosCartel(atleta.cartel)}</span>
        </span>
      ) : (
        <span className="card-atleta__cartel card-atleta__cartel--pendente">{TEXTOS.cartelCard}</span>
      )}
      <span className="absolute inset-x-0 bottom-0 z-[3] flex flex-col items-start gap-1 p-4 desktop:p-5">
        {titulo && <FaixaTitulo texto={titulo} como="span" className="mb-2 text-lg" />}
        {apelido && <span className="rotulo leading-tight text-rosa">{apelido}</span>}
        <span className="card-atleta__nome-caixa">
          <span className={`card-atleta__nome ${tamanhoNome}`}>{atleta.nome}</span>
          <span className="card-atleta__risco" aria-hidden="true" />
        </span>
        {localTexto && <span className="rotulo leading-tight text-fumaca">{localTexto}</span>}
        <ResumoCard atleta={atleta} />
        <span className="card-atleta__ver rotulo mt-1 text-rosa">
          <ConteudoVerFicha atleta={atleta} />
        </span>
      </span>
    </a>
  )

  return (
    <m.li
      className={`min-w-0 ${colunas}`}
      {...entrada}
      style={reduzido ? undefined : { rotateX, rotateY, transformPerspective: 1000 }}
      onPointerMove={aoMover}
      onPointerLeave={aoSair}
    >
      {estrela ? <div className="card-atleta--estrela moldura-brilho respira">{link}</div> : link}
    </m.li>
  )
}
