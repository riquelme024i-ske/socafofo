/* Rodapé: marca, eventos, redes do líder, crédito, piada, Política de Privacidade e o grito gigante vazado. */
import { ATLETAS, EQUIPE } from '../data/dados'
import { TEXTOS } from '../lib/textos'
import { Grito, ListaRedes, Marca } from './pecas'

const ANO = new Date().getFullYear()

export default function Rodape({ inerte = false }: { inerte?: boolean }) {
  const lider = ATLETAS.find((a) => a.id === EQUIPE.lider)
  return (
    <footer className="rodape com-grao" inert={inerte}>
      <div className="container-site flex flex-col items-start gap-3 pb-8">
        <p className="font-display text-display-m leading-none">
          <Marca />
        </p>
        <p className="text-fumaca">{TEXTOS.equipeDo + EQUIPE.eventos.join(' e do ')}</p>
        {lider && <ListaRedes redes={lider.redes} />}
        <p className="micro text-cinza">
          {TEXTOS.credito} © {ANO}
        </p>
        <p className="micro">{TEXTOS.piadaRodape}</p>
        <p className="micro">
          <a className="link-rede not-italic underline underline-offset-4" href="privacidade.html">
            {TEXTOS.privacidade}
          </a>
        </p>
        <a className="botao botao--fantasma mt-4" href="#topo">
          {TEXTOS.voltarTopo}
          <span className="seta seta--cima" aria-hidden="true">
            ↑
          </span>
        </a>
      </div>
      <p className="rodape__gigante" aria-hidden="true">
        <Grito />
      </p>
    </footer>
  )
}
