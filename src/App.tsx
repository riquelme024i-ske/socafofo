import { domAnimation, LazyMotion } from 'motion/react'
import { useState } from 'react'
import Cabecalho from './components/Cabecalho'
import DestaqueGatti from './components/DestaqueGatti'
import Fichas from './components/Fichas'
import FundoInterativo from './components/FundoInterativo'
import GradeAtletas from './components/GradeAtletas'
import Hero from './components/Hero'
import Interacoes from './components/Interacoes'
import Midia from './components/Midia'
import Rodape from './components/Rodape'
import Ticker from './components/Ticker'
import { TEXTOS } from './lib/textos'

export default function App() {
  // Menu do celular aberto: o conteúdo atrás do painel fica inerte (sem foco por Tab nem leitura).
  const [menuAberto, setMenuAberto] = useState(false)

  return (
    // LazyMotion + componentes `m`: só o pacote de animação do DOM (domAnimation), JS menor.
    <LazyMotion features={domAnimation} strict>
      <a className="pular-link" href="#conteudo">
        {TEXTOS.pular}
      </a>
      <FundoInterativo />
      <Interacoes />
      <Cabecalho aberto={menuAberto} aoMudar={setMenuAberto} />
      <main id="conteudo" inert={menuAberto} className={menuAberto ? 'invisible' : undefined}>
        <Hero />
        <DestaqueGatti />
        <Ticker />
        <GradeAtletas />
        <Fichas />
        <Midia />
      </main>
      <Rodape inerte={menuAberto} />
    </LazyMotion>
  )
}
