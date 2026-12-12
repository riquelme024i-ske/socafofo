/*
 * Política de Privacidade (privacidade.html). Mesmo texto de socafofo/privacidade.html, com uma mudança:
 * a versão React auto-hospeda as fontes (@fontsource), então o item "Google Fonts" virou "Fontes".
 * Texto escrito à mão (exceção aprovada): o nome da equipe vem de EQUIPE.nome mesmo assim.
 */
import { domAnimation, LazyMotion } from 'motion/react'
import { EQUIPE } from '../data/dados'
import FundoInterativo from './FundoInterativo'
import { LinkExterno } from './pecas'

export default function PaginaPrivacidade() {
  const nome = EQUIPE.nome
  return (
    <LazyMotion features={domAnimation} strict>
      <FundoInterativo />
      <main className="legal container-site max-w-[calc(760px+2*var(--margem))] py-12 leading-[1.7]" id="conteudo">
        <div className="bg-preto/80 p-5 tablet:p-8">
          <a
            className="mb-6 inline-flex min-h-11 items-center font-bold text-roxo-neon no-underline hover:text-rosa"
            href="./"
          >
            ← Voltar para o site
          </a>

          <h1 className="mb-2 font-display text-[clamp(40px,8vw,72px)] leading-none uppercase">Política de Privacidade</h1>
          <p className="mb-8 text-fumaca">Última atualização: 11 de dezembro de 2026</p>

          <p>
            Este site apresenta os atletas da equipe <strong>{nome}</strong>. Ele é só uma vitrine: não tem cadastro,
            login, formulário, loja nem comentários. Esta página explica, em linguagem simples, o que acontece com os seus
            dados quando você visita o site, de acordo com a Lei Geral de Proteção de Dados (LGPD, Lei nº 13.709/2018).
          </p>

          <h2>1. Dados que coletamos de você</h2>
          <p>
            <strong>Nenhum, diretamente.</strong> O site não pede seu nome, e-mail, telefone ou qualquer outro dado.
            Também não usamos cookies, ferramentas de análise (como Google Analytics), pixels de anúncio nem rastreadores.
          </p>

          <h2>2. Serviços de terceiros</h2>
          <ul>
            <li>
              <strong>Hospedagem:</strong> o servidor que entrega o site pode registrar dados técnicos de acesso (como
              endereço IP, data e hora e tipo de navegador) para funcionamento e segurança, conforme a política do provedor
              de hospedagem.
            </li>
            <li>
              <strong>Fontes:</strong> as fontes do site (Anton e Barlow) ficam hospedadas no próprio site. Seu navegador
              não se conecta ao Google nem a nenhum outro serviço de fontes para exibi-las.
            </li>
            <li>
              <strong>Redes sociais:</strong> o site tem links para o Instagram e outras redes dos atletas. Ao clicar, você
              sai deste site e passa a seguir as regras da rede social escolhida.
            </li>
          </ul>

          <h2>3. Dados dos atletas</h2>
          <p>
            As informações exibidas sobre os atletas (nome, apelido, cidade, altura, estilo de luta, cartel, resultados,
            fotos e perfis em redes sociais) são de caráter esportivo e público. Elas foram fornecidas pelos próprios
            atletas e pela equipe ou vêm de fontes públicas, como o site oficial do evento e o Sherdog. Não publicamos
            endereço, telefone, documentos ou outros dados sensíveis.
          </p>
          <p>O atleta que quiser corrigir ou remover qualquer informação ou foto pode pedir a qualquer momento pelo contato abaixo.</p>

          <h2>4. Seus direitos</h2>
          <p>
            Pela LGPD, você pode pedir confirmação, acesso, correção ou exclusão de dados pessoais seus que estejam neste
            site. Como não coletamos dados de visitantes, na prática isso vale principalmente para os atletas e pessoas que
            aparecem nas fotos.
          </p>

          <h2>5. Contato</h2>
          <p>
            Responsável pelo site: equipe {nome}. Fale com a gente pelo Instagram{' '}
            <LinkExterno url="https://www.instagram.com/riquelme.fofo/" className="inline-flex min-h-11 items-center align-middle">
              @riquelme.fofo
            </LinkExterno>
            .
          </p>

          <h2>6. Mudanças nesta política</h2>
          <p>
            Se o site passar a coletar algum dado (por exemplo, com um formulário de contato), esta página será atualizada
            antes disso, com a nova data no topo.
          </p>

          <a className="botao botao--primario mt-12" href="./">
            Voltar para os atletas
          </a>
        </div>
      </main>
    </LazyMotion>
  )
}
