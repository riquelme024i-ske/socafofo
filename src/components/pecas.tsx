/* Peças pequenas reaproveitadas em várias seções (porte dos "componentes pequenos" do app.js). */
import type { ReactNode } from 'react'
import { EQUIPE, type Atleta, type Foto, type Rede, type RedeSocial, type Resultado } from '../data/dados'
import { metodoCurto, partesGrito, partesNome, rotuloResultado, srcSeguro, urlSegura, type Relampago } from '../lib/regras'
import { srcsetWebp } from '../lib/imagens'
import { NOMES_REDE, TEXTOS } from '../lib/textos'

/** Texto só para leitor de tela. */
export function TextoOculto({ children }: { children: ReactNode }) {
  return <span className="sr-only">{children}</span>
}

interface FotoTratadaProps {
  foto: Foto
  className?: string
  /** No card a foto é decorativa: o alt descritivo fica na ficha. */
  decorativa?: boolean
  /** Foto de baixa resolução: granulado mais forte para disfarçar. */
  baixa?: boolean
  prioridade?: boolean
  /** Atributo sizes: largura aproximada em que a foto aparece (o navegador escolhe a variante WebP). */
  tamanhos?: string
}

export function FotoTratada({
  foto,
  className = '',
  decorativa = false,
  baixa = false,
  prioridade = false,
  tamanhos = '100vw',
}: FotoTratadaProps) {
  const src = srcSeguro(foto.src)
  const webp = src ? srcsetWebp(foto.src) : null
  const img = src && (
    <img
      src={src}
      alt={decorativa ? '' : foto.alt}
      width={foto.largura}
      height={foto.altura}
      loading={prioridade ? 'eager' : 'lazy'}
      fetchPriority={prioridade ? 'high' : 'auto'}
      decoding="async"
      style={foto.foco ? { objectPosition: foto.foco } : undefined}
    />
  )
  return (
    <div className={`foto-tratada ${baixa ? 'foto-tratada--baixa' : ''} ${className}`}>
      {img &&
        (webp ? (
          <picture>
            <source type="image/webp" srcSet={webp} sizes={tamanhos} />
            {img}
          </picture>
        ) : (
          img
        ))}
    </div>
  )
}

export function Selo({ resultado, pequeno = false }: { resultado: Resultado; pequeno?: boolean }) {
  return (
    <span className={`selo selo--${resultado} ${pequeno ? 'selo--pequeno' : ''}`}>
      {resultado === 'pendente' && (
        <span className="font-texto text-sm" aria-hidden="true">
          ⧗
        </span>
      )}
      {rotuloResultado(resultado)}
    </span>
  )
}

/** Carimbo "TKO EM 11s". */
export function Carimbo({ rel, className = '' }: { rel: Relampago; className?: string }) {
  return (
    <span className={`carimbo ${className}`}>
      {`${metodoCurto(rel.luta.metodo).toUpperCase()} EM ${rel.segundos}s`}
    </span>
  )
}

interface FaixaTituloProps {
  texto: string
  className?: string
  como?: 'p' | 'span'
}

/** Faixa "♛ O MAIOR SOCA FOFO". */
export function FaixaTitulo({ texto, className = '', como: Tag = 'p' }: FaixaTituloProps) {
  return (
    <Tag className={`faixa-titulo ${className}`}>
      <span className="faixa-titulo__coroa" aria-hidden="true">
        ♛︎
      </span>
      <TextoOculto>Título da equipe: </TextoOculto>
      <span>{texto}</span>
    </Tag>
  )
}

/** Link externo: nova aba, rel seguro e aviso para leitor de tela. Só https. */
export function LinkExterno({ url, className = '', children }: { url: string; className?: string; children: ReactNode }) {
  const seguro = urlSegura(url)
  if (!seguro) return null
  return (
    <a className={className} href={seguro} target="_blank" rel="noopener noreferrer">
      {children}
      <TextoOculto>{TEXTOS.novaAba}</TextoOculto>
    </a>
  )
}

/** Ícone (decorativo) da rede social, desenhado em SVG no próprio JSX. */
function IconeRede({ rede }: { rede: RedeSocial }) {
  if (rede === 'x') {
    return (
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
        <path fill="currentColor" d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.2-8.3L1.8 3h6.4l4.4 5.8L17.8 3Zm-1.1 16.2h1.7L7.2 4.7H5.4l11.3 14.5Z" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
      <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="17.3" cy="6.7" r="1.3" fill="currentColor" />
    </svg>
  )
}

export function ListaRedes({ redes, className = '' }: { redes: Rede[]; className?: string }) {
  const validas = redes.filter((r) => urlSegura(r.url))
  if (!validas.length) return null
  return (
    <ul className={`flex flex-wrap gap-x-6 gap-y-2 ${className}`}>
      {validas.map((r) => (
        <li key={r.url}>
          <LinkExterno url={r.url} className="link-rede rotulo gap-2">
            <span className={`link-rede__icone link-rede__icone--${r.rede}`}>
              <IconeRede rede={r.rede} />
            </span>
            {`${NOMES_REDE[r.rede] ?? r.rede} @${r.usuario}`}
          </LinkExterno>
        </li>
      ))}
    </ul>
  )
}

/** "Ver ficha →" com o nome do atleta só para leitor de tela. A seta anda no hover. */
export function ConteudoVerFicha({ atleta }: { atleta: Atleta }) {
  return (
    <>
      {TEXTOS.verFicha}
      <TextoOculto>{` de ${atleta.nome}`}</TextoOculto>
      <span className="seta ml-[0.3em]" aria-hidden="true">
        →
      </span>
    </>
  )
}

export function Adversario({ nome, className = '' }: { nome: string; className?: string }) {
  return (
    <p className={`text-lg leading-snug font-bold ${className}`}>
      <span className="text-micro font-medium text-fumaca italic">vs. </span>
      {nome}
    </p>
  )
}

/** Grito "SO-CA FO-FO!" montado a partir de EQUIPE.nome (hifens em rosa, "!" inclinado). */
export function Grito({ className = '' }: { className?: string }) {
  const partes = partesGrito(EQUIPE.nome)
  return (
    <span className={`grito ${className}`}>
      {partes.map(([a, b], i) => (
        <span key={i}>
          {i > 0 && ' '}
          {a}
          {b && (
            <>
              <span className="grito__hifen">-</span>
              {b}
            </>
          )}
        </span>
      ))}
      <span className="grito__exclamacao">!</span>
    </span>
  )
}

/** Nome da equipe em duas cores (cabeçalho e rodapé): "SOCA" branco, "FOFO" rosa. */
export function Marca() {
  const { primeira, resto } = partesNome(EQUIPE.nome)
  return (
    <>
      <span className="text-texto">{primeira}</span>
      {resto && (
        <>
          {/* Espaço não separável: dentro de flex (cabeçalho) um espaço comum some ("SOCAFOFO"), e espaço + margem
              dobrava o vão no rodapé (bloco). O \u00A0 (espaço não separável) aparece igual nos dois e o leitor de tela lê "SOCA FOFO". */}
          {'\u00A0'}
          <span className="text-rosa">{resto}</span>
        </>
      )}
    </>
  )
}
