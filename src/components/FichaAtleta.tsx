/*
 * Ficha "tale of the tape" de um atleta (porte de criarFichaAtleta / criarFichaConstrucao do app.js).
 * Conteúdo: número do corner, papel, nome e apelido, etiquetas de estilo, tabela, barras de anos de treino,
 * cartel V-D-E, bio/destaque, títulos de zoeira, lutas (com selos VITÓRIA / EM BREVE), redes.
 * Só dados de dados.ts; o que falta vira estado vazio (design.md 8), nunca chute.
 */
import { m, useReducedMotion } from 'motion/react'
import type { Atleta, Cartel, Luta } from '../data/dados'
import { useEntrada } from '../hooks/useEntrada'
import {
  alcunhaContemApelido,
  descreverVitoria,
  ehEstrela,
  formatarAltura,
  formatarCartel,
  formatarData,
  formatarLocal,
  formatarRound,
  idFicha,
  nomeDaFonte,
  ordenarLutas,
  ouEmBreve,
  plural,
  semDados,
  tituloEquipe,
  vazio,
  vitoriaRelampago,
  type Relampago,
} from '../lib/regras'
import { TEXTOS } from '../lib/textos'
import Contador from './Contador'
import { LetrasEmSequencia } from './grafismos'
import { Adversario, Carimbo, FaixaTitulo, FotoTratada, LinkExterno, ListaRedes, Selo, TextoOculto } from './pecas'

/* ---------- Peças da ficha ---------- */

function CabecaFicha({ atleta, numero }: { atleta: Atleta; numero: string }) {
  // Se a alcunha já contém o apelido, mostra só a alcunha (para não sair "“Fofo” · Nada Fofo").
  const contem = alcunhaContemApelido(atleta)
  const principal = contem ? atleta.alcunha : atleta.apelido
  const apelido = principal ? `“${principal}”` : null
  const extra = atleta.alcunha && !contem ? atleta.alcunha : null
  return (
    <>
      <span
        className="ficha__numero absolute top-3 right-[var(--margem)] z-[-1] text-[96px] tablet:text-[128px] desktop:right-12 desktop:text-[160px]"
        aria-hidden="true"
      >
        {numero}
      </span>
      <p className="sobretitulo -mb-4">{atleta.lider ? TEXTOS.lider : TEXTOS.atleta}</p>
      <h3
        className="font-display text-display-l tracking-[0.01em] break-words uppercase"
        id={`${idFicha(atleta)}-nome`}
      >
        <LetrasEmSequencia texto={atleta.nome} />
      </h3>
      {(apelido || extra) && (
        <p className="-mt-3 font-display text-display-s tracking-[0.02em] text-rosa uppercase">
          {apelido}
          {extra && <span className="text-fumaca">{(apelido ? ' · ' : '') + extra}</span>}
        </p>
      )}
    </>
  )
}

function Etiquetas({ estilos, anos }: { estilos: string[]; anos: Record<string, number> | null }) {
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Estilos de luta">
      {estilos.map((estilo, i) => {
        const n = anos && typeof anos[estilo] === 'number' ? anos[estilo] : null
        return (
          <li key={estilo} className={`etiqueta ${i === 0 ? 'etiqueta--base' : ''}`}>
            {estilo}
            {n !== null && (
              <span className="etiqueta__anos">
                <span aria-hidden="true">{n}</span>
                <TextoOculto>{`, ${plural(n, 'ano', 'anos')}`}</TextoOculto>
              </span>
            )}
          </li>
        )
      })}
    </ul>
  )
}

interface LinhaTabelaProps {
  rotulo: string
  valor: string | null
  pendente?: boolean
  /** Link da fonte do dado (https), mostrado pequeno embaixo do valor. */
  fonte?: string | null
  nomeFonte?: string
}

function LinhaTabela({ rotulo, valor, pendente = false, fonte = null, nomeFonte = TEXTOS.fonte }: LinhaTabelaProps) {
  return (
    <div className="ficha__linha flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-grade py-3 min-[24rem]:flex-nowrap">
      <dt className="ficha__rotulo rotulo shrink-0 leading-tight text-cinza">{rotulo}</dt>
      {valor === null ? (
        <dd>
          <Selo resultado="pendente" />
        </dd>
      ) : (
        <dd
          className={
            pendente
              ? 'ficha__valor min-w-0 text-right text-micro font-medium break-words text-cinza italic'
              : 'ficha__valor flex min-w-0 flex-col items-end text-right font-display text-display-s tracking-[0.02em] break-words uppercase'
          }
        >
          {valor}
          {fonte && (
            <LinkExterno
              url={fonte}
              className="link-seta rotulo -mb-3 inline-flex min-h-11 items-center gap-1 font-texto text-micro tracking-[0.12em] text-roxo-neon"
            >
              <TextoOculto>{`${TEXTOS.fonte}: `}</TextoOculto>
              {nomeFonte}
              <span className="seta seta--diag" aria-hidden="true">
                ↗
              </span>
            </LinkExterno>
          )}
        </dd>
      )}
    </div>
  )
}

/** Tabela "tale of the tape". cartelNaLinha: cartel desconhecido vira texto na própria linha. */
function Tabela({ atleta, cartelNaLinha }: { atleta: Atleta; cartelNaLinha: boolean }) {
  return (
    <dl className="w-full border-t border-grade">
      <LinhaTabela rotulo="Cidade" valor={formatarLocal(atleta.cidade, atleta.uf)} />
      <LinhaTabela rotulo="Altura" valor={formatarAltura(atleta.alturaCm)} />
      {atleta.categoria && (
        <LinhaTabela rotulo="Categoria" valor={atleta.categoria} fonte={atleta.categoriaFonte} nomeFonte={nomeDaFonte(atleta.categoriaFonte)} />
      )}
      {/* Com estilos conhecidos, as etiquetas logo acima já mostram o estilo: a linha só existe no estado EM BREVE. */}
      {vazio(atleta.estilos) && <LinhaTabela rotulo="Estilo" valor={null} />}
      {atleta.cartel ? (
        <LinhaTabela rotulo="Cartel" valor={formatarCartel(atleta.cartel)} />
      ) : cartelNaLinha ? (
        <LinhaTabela rotulo="Cartel" valor={TEXTOS.cartelLinha} pendente />
      ) : null}
      {atleta.outrosCarteis?.map((outro) => (
        <LinhaTabela key={outro.modalidade} rotulo={`Cartel ${outro.modalidade}`} valor={outro.cartel} />
      ))}
    </dl>
  )
}

function CartelGrande({ cartel }: { cartel: Cartel | null }) {
  const numeros = 'flex items-baseline gap-2 font-display text-display-m leading-none'
  const num = 'placar text-[1.6em]'
  if (!cartel) {
    return (
      <div>
        <p className={numeros} aria-hidden="true">
          <span className={`${num} cartel__num--pendente`}>?</span>
          <span className="text-cinza">–</span>
          <span className={`${num} cartel__num--pendente`}>?</span>
          <span className="text-cinza">–</span>
          <span className={`${num} cartel__num--pendente`}>?</span>
        </p>
        <p className="micro mt-2">{TEXTOS.cartelPendente}</p>
      </div>
    )
  }
  const leitura = `Cartel: ${plural(cartel.vitorias, 'vitória', 'vitórias')}, ${plural(cartel.derrotas, 'derrota', 'derrotas')}, ${plural(cartel.empates, 'empate', 'empates')}`
  const nota = [TEXTOS.legendaCartel, cartel.tipo ? `cartel ${cartel.tipo}` : null, cartel.nota].filter(Boolean).join(' · ')
  return (
    <div>
      <p className={numeros}>
        <TextoOculto>{leitura}</TextoOculto>
        <span className={`${num} text-rosa`} aria-hidden="true">
          {cartel.vitorias}
        </span>
        <span className="text-cinza" aria-hidden="true">
          –
        </span>
        <span className={`${num} text-texto`} aria-hidden="true">
          {cartel.derrotas}
        </span>
        <span className="text-cinza" aria-hidden="true">
          –
        </span>
        <span className={`${num} text-texto`} aria-hidden="true">
          {cartel.empates}
        </span>
      </p>
      <p className="micro mt-2">{nota}</p>
    </div>
  )
}

/** Barras de "tempo de tatame" (anos de treino por estilo). Crescem ao entrar na tela. */
function Tatame({ estilos, anos }: { estilos: string[]; anos: Record<string, number> }) {
  const reduzido = useReducedMotion()
  const lista = estilos.filter((e) => typeof anos[e] === 'number')
  if (!lista.length) return null
  const maximo = Math.max(...lista.map((e) => anos[e]))
  return (
    <div className="w-full">
      <ul className="flex flex-col gap-2" aria-label="Anos de treino por estilo">
        {lista.map((e, i) => (
          <li key={e} className="tatame__linha grid grid-cols-[6.5rem_1fr_2rem] items-center gap-3">
            <span className="tatame__rotulo text-label font-bold tracking-[0.08em] text-fumaca uppercase">{e}</span>
            <span className="tatame__trilho h-2.5 bg-grade">
              <m.span
                className="tatame__barra block h-full origin-left bg-[image:var(--degrade-marra)]"
                aria-hidden="true"
                style={{ width: `${Math.max(6, Math.round((anos[e] / maximo) * 100))}%` }}
                initial={reduzido ? false : { scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.8 }}
                transition={{ duration: 0.8, delay: 0.1 + i * 0.08, ease: [0.22, 1, 0.36, 1] }}
              />
            </span>
            <span className="tatame__num text-right font-display text-display-s leading-none">
              {anos[e]}
              <TextoOculto>{` ${anos[e] === 1 ? 'ano' : 'anos'}`}</TextoOculto>
            </span>
          </li>
        ))}
      </ul>
      <p className="micro mt-2">{TEXTOS.anosTreino}</p>
    </div>
  )
}

function CardLuta({ luta, indice }: { luta: Luta; indice: number }) {
  const entrada = useEntrada(indice * 0.08, 12)
  const data = formatarData(luta.data)
  const detalhes = [luta.metodo, formatarRound(luta.round), luta.tempo].filter(Boolean).join(' · ')
  const local = [luta.local, luta.categoria].filter(Boolean).join(' · ')
  return (
    <m.li className={`luta luta--${luta.resultado}`} {...entrada}>
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h4 className="font-display text-display-s tracking-[0.02em] uppercase">{ouEmBreve(luta.evento)}</h4>
        {data && <span className="rotulo text-cinza">{data}</span>}
      </div>
      {luta.adversario && <Adversario nome={luta.adversario} />}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 py-1">
        <Selo resultado={luta.resultado} />
        {detalhes && <span className="text-fumaca">{detalhes}</span>}
      </div>
      {local && <p className="micro text-cinza">{local}</p>}
      {luta.nota && <p className="micro">{luta.nota}</p>}
      {luta.fonte && (
        <LinkExterno url={luta.fonte} className="link-seta rotulo -my-2 inline-flex min-h-11 items-center gap-1 self-start text-roxo-neon">
          {TEXTOS.fonte}
          <span className="seta seta--diag" aria-hidden="true">
            ↗
          </span>
        </LinkExterno>
      )}
    </m.li>
  )
}

/** Card tracejado de luta sem dados (revanche ou "Lutas a atualizar"). */
function LutaFantasma({ titulo, adversario, nota, indice }: { titulo: string; adversario: string | null; nota: string; indice: number }) {
  const entrada = useEntrada(indice * 0.08, 12)
  return (
    <m.li className="luta luta--pendente luta--fantasma" {...entrada}>
      <h4 className="font-display text-display-s tracking-[0.02em] uppercase">{titulo}</h4>
      {adversario && <Adversario nome={adversario} />}
      <div className="py-1">
        <Selo resultado="pendente" />
      </div>
      <p className="micro">{nota}</p>
    </m.li>
  )
}

/** Bloco "11 SEGUNDOS" dentro da ficha. */
function Impacto({ atleta, rel }: { atleta: Atleta; rel: Relampago }) {
  const reduzido = useReducedMotion()
  const titulo = tituloEquipe(atleta)
  return (
    <m.div
      className="impacto com-grao"
      initial={reduzido ? false : { opacity: 0, scale: 0.9, rotate: -6 }}
      whileInView={{ opacity: 1, scale: 1, rotate: -2 }}
      viewport={{ once: true, amount: 0.5 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
    >
      {titulo && <FaixaTitulo texto={titulo} className="faixa-titulo--impacto mb-4 text-[clamp(1.25rem,1rem+1.2vw,1.75rem)]" />}
      <p className="flex flex-wrap items-end gap-x-3 font-display leading-[0.85] uppercase">
        <Contador ate={rel.segundos} className="text-[120px] tabular-nums desktop:text-[180px]" />
        <span className="pb-[0.4em] text-[32px] leading-none">{TEXTOS.impactoSegundos}</span>
      </p>
      <p className="rotulo mt-3 leading-snug">{`${descreverVitoria(rel.luta)} · ${ouEmBreve(rel.luta.evento)}`}</p>
      <p className="mt-2 text-micro font-medium italic">{TEXTOS.impactoPiada}</p>
    </m.div>
  )
}

function LinkVoltar() {
  return (
    <a className="link-seta link-seta--volta rotulo inline-flex min-h-11 items-center gap-2 text-fumaca no-underline" href="#atletas">
      <span className="seta seta--volta" aria-hidden="true">
        ←
      </span>
      {TEXTOS.voltar}
    </a>
  )
}

/* ---------- Ficha ---------- */

interface FichaAtletaProps {
  atleta: Atleta
  indice: number
  /** Mensagem para o card de "Lutas a atualizar" (rodízio calculado em Fichas). */
  mensagemVazia: string | null
}

export default function FichaAtleta({ atleta, indice, mensagemVazia }: FichaAtletaProps) {
  const entrada = useEntrada(0, 32)
  const numero = String(indice + 1).padStart(2, '0')
  const par = indice % 2 === 1 // no desktop alterna a foto entre esquerda e direita
  const idNome = `${idFicha(atleta)}-nome`

  if (semDados(atleta)) {
    return (
      <m.article
        className={`ficha flex flex-col desktop:grid ${par ? 'desktop:grid-cols-[minmax(0,1fr)_300px]' : 'desktop:grid-cols-[300px_minmax(0,1fr)]'}`}
        id={idFicha(atleta)}
        aria-labelledby={idNome}
        {...entrada}
      >
        <div className="ficha__fundo" aria-hidden="true" />
        <FotoTratada
          foto={atleta.foto}
          baixa
          tamanhos="300px"
          className={`mx-auto w-full max-w-[300px] aspect-[4/5] tablet:aspect-auto tablet:h-[460px] desktop:-mt-6 desktop:h-[525px] desktop:w-[300px] ${par ? 'desktop:order-2 desktop:mr-6' : 'desktop:ml-6'}`}
        />
        <div className="relative flex min-w-0 flex-col items-start gap-6 px-[var(--margem)] py-8 desktop:order-1 desktop:px-12 desktop:pt-16 desktop:pb-12">
          <CabecaFicha atleta={atleta} numero={numero} />
          <div className="w-full overflow-hidden border-2 border-dashed border-grade px-4 py-6">
            <p className="font-display text-display-m text-roxo-neon uppercase">{TEXTOS.construcaoTitulo}</p>
            <p className="construcao__faixa rotulo">{TEXTOS.construcaoFaixa}</p>
            <p className="micro">{TEXTOS.construcaoNota}</p>
          </div>
          <LinkVoltar />
        </div>
      </m.article>
    )
  }

  const rel = vitoriaRelampago(atleta)
  const estrela = ehEstrela(atleta)

  // Lutas cadastradas + card fantasma quando faz sentido.
  const lutas = ordenarLutas(atleta.lutas)
  const fantasma = atleta.revanche
    ? { titulo: TEXTOS.revanche, adversario: atleta.revanche, nota: TEXTOS.revancheNota }
    : lutas.length === 0 && atleta.cartel && mensagemVazia
      ? { titulo: TEXTOS.lutasAtualizar, adversario: null, nota: mensagemVazia }
      : null
  // Sem nada útil (sem cartel, sem lutas, sem revanche): o bloco de lutas some (design.md 8.5).
  const mostrarLutas = lutas.length > 0 || fantasma !== null
  // Cartel desconhecido + bloco de lutas visível: o cartel vira texto na tabela.
  const cartelNaLinha = !atleta.cartel && mostrarLutas
  const temTatame = !!atleta.anosTreino && atleta.estilos.some((e) => typeof atleta.anosTreino?.[e] === 'number')
  // Foto pequena (ex.: Strickland, 261 px): no máximo 300 px de largura, sem esticar no tablet (design.md 2.4).
  const fotoBaixa = atleta.foto.largura < 400
  const classeFoto = fotoBaixa
    ? 'mx-auto aspect-[4/5] w-full max-w-[300px]'
    : 'aspect-[4/5] w-full tablet:aspect-[16/10] desktop:aspect-[4/5]'

  return (
    <m.article
      className={`ficha flex flex-col desktop:grid desktop:items-start ${estrela ? 'ficha--estrela' : ''} ${
        par ? 'desktop:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]' : 'desktop:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]'
      }`}
      id={idFicha(atleta)}
      aria-labelledby={idNome}
      {...entrada}
    >
      <div className="ficha__fundo" aria-hidden="true" />

      <div
        className={`ficha__midia relative desktop:sticky desktop:top-[calc(var(--cabecalho-h)+2rem)] desktop:-mt-6 ${
          par ? 'desktop:order-2 desktop:mr-6' : 'desktop:ml-6'
        }`}
      >
        <FotoTratada
          foto={atleta.foto}
          baixa={fotoBaixa}
          tamanhos={fotoBaixa ? '300px' : '(min-width: 60rem) 500px, 100vw'}
          className={`${classeFoto} ${estrela ? 'shadow-[8px_8px_0_var(--color-rosa)]' : ''}`}
        />
        {rel && <Carimbo rel={rel} className="top-4 left-4 text-xl" />}
      </div>

      <div
        className={`relative flex min-w-0 flex-col items-start gap-6 px-[var(--margem)] py-8 *:max-w-full desktop:px-12 desktop:pt-16 desktop:pb-12 ${
          par ? 'desktop:order-1' : ''
        }`}
      >
        <CabecaFicha atleta={atleta} numero={numero} />
        {/* Com a barra de tatame, os anos não se repetem nas etiquetas. */}
        {!vazio(atleta.estilos) && <Etiquetas estilos={atleta.estilos} anos={temTatame ? null : atleta.anosTreino} />}
        <Tabela atleta={atleta} cartelNaLinha={cartelNaLinha} />
        {temTatame && atleta.anosTreino && <Tatame estilos={atleta.estilos} anos={atleta.anosTreino} />}
        {!cartelNaLinha && <CartelGrande cartel={atleta.cartel} />}
        {atleta.bio && (
          <blockquote className="ficha__bio">
            <p>{atleta.bio}</p>
          </blockquote>
        )}
        {atleta.destaque && !rel && (
          <blockquote className="ficha__bio">
            <p>{atleta.destaque}</p>
          </blockquote>
        )}
        {!vazio(atleta.titulos) && (
          <ul className="flex flex-col gap-1" aria-label="Títulos (de zoeira)">
            {atleta.titulos.map((t) => (
              <li key={t} className="ficha__titulo micro">
                {t}
              </li>
            ))}
          </ul>
        )}
        {mostrarLutas && (
          <div className="w-full">
            <p className="rotulo mb-4 text-roxo-neon">Lutas</p>
            {rel && <Impacto atleta={atleta} rel={rel} />}
            {rel && atleta.destaque && <p className="micro -mt-2 mb-6">{atleta.destaque}</p>}
            <ol className="flex flex-col gap-3">
              {lutas.map((luta, i) => (
                <CardLuta key={`${luta.evento}-${luta.data}-${i}`} luta={luta} indice={i} />
              ))}
              {fantasma && <LutaFantasma {...fantasma} indice={lutas.length} />}
            </ol>
          </div>
        )}
        <ListaRedes redes={atleta.redes} />
        <LinkVoltar />
      </div>
    </m.article>
  )
}
