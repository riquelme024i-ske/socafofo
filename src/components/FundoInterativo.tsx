/*
 * FundoInterativo: textura líquida atrás de tudo (pedido do dono, 2ª rodada: "fluido, como um riacho,
 * mas sem ondas"). Camadas:
 *  1. <canvas> WebGL com ruído fractal + domain warping (fbm dentro de fbm): a textura escoa sozinha,
 *     devagar, em preto, roxo e um pouco de rosa avermelhado, com "veios" finos de luz (tipo marmorizado).
 *  2. O mouse (ou o dedo) arrasta o fluxo: as últimas N posições do cursor, com a velocidade de cada uma,
 *     viram uniforms; o shader empurra o campo na direção do movimento e o rastro se dissipa sozinho.
 *  3. Ao rolar a página, o "riacho" corre junto (o campo desliza com a rolagem).
 *  4. Malha do octógono discreta (CSS) com parallax ao rolar, e um véu escuro para o texto ficar legível.
 *  (O granulado fino é o body::after do index.css; o shader só põe um pontilhado leve contra o degradê em faixas.)
 * Desempenho: renderiza em meia resolução (0,4 no toque), escala com CSS, teto de dpr 1.5, pausa com a aba
 * oculta, 30 qps em tela de toque. Sem WebGL: degradê estático em CSS (.fundo--estatico).
 * Com prefers-reduced-motion: um único quadro parado (redesenhado só ao mudar o tamanho).
 * CSP: script-src 'self' basta (os shaders são strings do bundle; WebGL não usa eval).
 */
import { m, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

const N_PONTOS = 14 // posições guardadas do rastro do cursor
const VIDA_RASTRO = 1.1 // segundos até o rastro cair para ~37%
const TILE_MALHA = 40 // mesmo tamanho do ladrilho --malha-cage
const TILE_MALHA_GRANDE = 120 // mesmo tamanho do ladrilho --malha-cage-grande
const QUADRO_TOQUE_MS = 1000 / 30 // tela de toque: 30 qps

const VERTEX = `
attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
`

/** Fragment shader. OCT (oitavas do ruído) entra por #define: 5 no desktop, 4 no toque. */
function fragment(oitavas: number): string {
  return `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
#define OCT ${oitavas}
#define N ${N_PONTOS}
uniform vec2 u_res;
uniform float u_t;
uniform float u_rolagem;
uniform vec4 u_pts[N];   // xy: posição (espaço com proporção), zw: velocidade
uniform float u_forca[N];
uniform vec3 u_cursor;   // xy: posição atual, z: intensidade do brilho

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float ruido(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
const mat2 GIRO = mat2(0.8, 0.6, -0.6, 0.8);
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < OCT; i++) {
    v += a * ruido(p);
    p = GIRO * p * 2.03 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  float prop = u_res.x / u_res.y;
  vec2 p = vec2(uv.x * prop, uv.y);

  // Rastro do cursor: arrasta o campo na direção do movimento, com um leve redemoinho.
  vec2 desl = vec2(0.0);
  float toque = 0.0;
  for (int i = 0; i < N; i++) {
    vec2 d = p - u_pts[i].xy;
    float f = exp(-dot(d, d) * 22.0) * u_forca[i];
    desl -= u_pts[i].zw * f;
    desl += vec2(-d.y, d.x) * f * 0.35;
    toque += f;
  }

  float t = u_t * 0.045;
  vec2 q0 = p * 1.7 + desl * 1.6;
  q0.y -= u_rolagem;
  vec2 q = vec2(fbm(q0 + vec2(0.0, t)), fbm(q0 + vec2(5.2, 1.3) - vec2(t * 0.8, 0.0)));
  vec2 r = vec2(fbm(q0 + 3.6 * q + vec2(1.7, 9.2) + 1.1 * t), fbm(q0 + 3.6 * q + vec2(8.3, 2.8) - 0.9 * t));
  float f = fbm(q0 + 3.2 * r);

  vec3 preto  = vec3(0.020, 0.016, 0.027); // #050407
  vec3 noite  = vec3(0.118, 0.043, 0.235); // #1E0B3C
  vec3 roxo   = vec3(0.357, 0.129, 0.714); // #5B21B6
  vec3 neon   = vec3(0.655, 0.545, 0.980); // #A78BFA
  vec3 rosa   = vec3(0.957, 0.247, 0.369); // #F43F5E
  vec3 sangue = vec3(0.745, 0.071, 0.235); // #BE123C

  vec3 c = mix(preto, noite, smoothstep(0.25, 0.8, f));
  c = mix(c, roxo, smoothstep(0.35, 0.95, f * length(q)) * 0.6);
  // rosa avermelhado com moderação: só onde o segundo nível do warp se concentra
  c = mix(c, sangue, smoothstep(0.55, 0.85, r.x * f * 1.35) * 0.45);
  // veios finos (curvas de nível do campo): o brilho da água correndo, sem ondas
  float nivel = abs(fract(f * 7.0 + q.x * 1.5) - 0.5);
  float veio = 1.0 - smoothstep(0.0, 0.05, nivel);
  c += neon * veio * (0.035 + 0.05 * length(r));
  // onde o cursor passou: o fluido acende de leve (neon e rosa)
  float aceso = toque / (1.0 + toque);
  c += rosa * aceso * 0.07 + neon * veio * aceso * 0.22;
  vec2 dc = p - u_cursor.xy;
  c += roxo * exp(-dot(dc, dc) * 9.0) * u_cursor.z * 0.22;
  // vinheta: bordas mais escuras
  vec2 v = uv - 0.5;
  c *= 1.0 - dot(v, v) * 0.9;
  // teto de luminância: o texto por cima continua com contraste AA
  float lum = dot(c * c, vec3(0.2126, 0.7152, 0.0722));
  c *= sqrt(min(1.0, 0.065 / max(lum, 1e-5)));
  // pontilhado leve contra faixas no degradê
  c += (hash(gl_FragCoord.xy + fract(u_t)) - 0.5) / 255.0;
  gl_FragColor = vec4(c, 1.0);
}
`
}

interface Ponto {
  x: number
  y: number
  vx: number
  vy: number
  /** performance.now() em que o ponto nasceu */
  nasc: number
}

function compilar(gl: WebGLRenderingContext, tipo: number, fonte: string): WebGLShader | null {
  const sh = gl.createShader(tipo)
  if (!sh) return null
  gl.shaderSource(sh, fonte)
  gl.compileShader(sh)
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh)
    return null
  }
  return sh
}

function criarPrograma(gl: WebGLRenderingContext, oitavas: number): WebGLProgram | null {
  const vs = compilar(gl, gl.VERTEX_SHADER, VERTEX)
  const fs = compilar(gl, gl.FRAGMENT_SHADER, fragment(oitavas))
  if (!vs || !fs) return null
  const prog = gl.createProgram()
  if (!prog) return null
  gl.attachShader(prog, vs)
  gl.attachShader(prog, fs)
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  return prog
}

export default function FundoInterativo() {
  const reduzido = useReducedMotion() ?? false
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [semWebgl, setSemWebgl] = useState(false)

  // Parallax da malha ao rolar (em múltiplos do ladrilho: o desenho nunca "acaba").
  const { scrollY } = useScroll()
  const malhaY = useTransform(scrollY, (v) => -((v * 0.22) % TILE_MALHA))
  const malhaGrandeY = useTransform(scrollY, (v) => -((v * 0.1) % TILE_MALHA_GRANDE))

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const opcoesGl: WebGLContextAttributes = {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: false,
      preserveDrawingBuffer: false,
      powerPreference: 'low-power',
    }
    const gl = (canvas.getContext('webgl', opcoesGl) ?? canvas.getContext('experimental-webgl', opcoesGl)) as WebGLRenderingContext | null
    const toque = window.matchMedia('(pointer: coarse)').matches
    const prog = gl ? criarPrograma(gl, toque ? 4 : 5) : null
    if (!gl || !prog) {
      setSemWebgl(true)
      return
    }

    gl.useProgram(prog)
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW) // um triângulo cobre a tela
    const aPos = gl.getAttribLocation(prog, 'a_pos')
    gl.enableVertexAttribArray(aPos)
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)
    const uRes = gl.getUniformLocation(prog, 'u_res')
    const uT = gl.getUniformLocation(prog, 'u_t')
    const uRolagem = gl.getUniformLocation(prog, 'u_rolagem')
    const uPts = gl.getUniformLocation(prog, 'u_pts')
    const uForca = gl.getUniformLocation(prog, 'u_forca')
    const uCursor = gl.getUniformLocation(prog, 'u_cursor')

    const escala = toque ? 0.4 : 0.5 // fração da resolução da tela (o CSS estica)
    const pts: Ponto[] = []
    const arrPts = new Float32Array(N_PONTOS * 4)
    const arrForca = new Float32Array(N_PONTOS)
    let w = 0 // tamanho CSS
    let h = 0
    let raf = 0
    let ultimoQuadro = 0
    let perdido = false
    // cursor suavizado (mola simples): só para o brilho
    const cursor = { x: 0.5, y: 0.5, alvoX: 0.5, alvoY: 0.5, luz: 0, alvoLuz: 0 }
    const inicioT = performance.now() - 20000 // começa "no meio" do fluxo

    const dimensionar = () => {
      const novoW = canvas.clientWidth
      const novoH = canvas.clientHeight
      // No celular a barra de endereço muda a altura ao rolar: só redimensiona se a largura mudar ou a altura crescer.
      if (novoW === w && novoH <= h) return false
      w = novoW
      h = novoH
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.max(1, Math.round(w * dpr * escala))
      canvas.height = Math.max(1, Math.round(h * dpr * escala))
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(uRes, canvas.width, canvas.height)
      return true
    }

    /** px da tela -> espaço do shader (y para cima, x multiplicado pela proporção). */
    const paraShader = (cx: number, cy: number) => ({ x: (cx / w) * (w / h), y: 1 - cy / h })

    const desenhar = (agora: number) => {
      const t = (agora - inicioT) / 1000
      // rastro: força cai com a idade
      for (let i = 0; i < N_PONTOS; i++) {
        const pt = pts[i]
        if (pt) {
          const idade = (agora - pt.nasc) / 1000
          arrPts[i * 4] = pt.x
          arrPts[i * 4 + 1] = pt.y
          arrPts[i * 4 + 2] = pt.vx
          arrPts[i * 4 + 3] = pt.vy
          arrForca[i] = Math.exp(-idade / VIDA_RASTRO)
        } else {
          arrForca[i] = 0
          arrPts[i * 4] = -10
          arrPts[i * 4 + 1] = -10
        }
      }
      cursor.x += (cursor.alvoX - cursor.x) * 0.12
      cursor.y += (cursor.alvoY - cursor.y) * 0.12
      cursor.luz += (cursor.alvoLuz - cursor.luz) * 0.05
      gl.uniform1f(uT, t)
      gl.uniform1f(uRolagem, (window.scrollY / Math.max(1, h)) * 0.35)
      gl.uniform4fv(uPts, arrPts)
      gl.uniform1fv(uForca, arrForca)
      gl.uniform3f(uCursor, cursor.x, cursor.y, cursor.luz)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    const passo = (agora: number) => {
      raf = requestAnimationFrame(passo)
      if (toque && ultimoQuadro && agora - ultimoQuadro < QUADRO_TOQUE_MS - 2) return
      ultimoQuadro = agora
      desenhar(agora)
    }

    const iniciar = () => {
      if (raf || reduzido || perdido || document.hidden) return
      ultimoQuadro = 0
      raf = requestAnimationFrame(passo)
    }
    const parar = () => {
      cancelAnimationFrame(raf)
      raf = 0
    }

    // Entrada: mouse/caneta e dedo. Um ponto novo a cada ~24 ms (ou se andou bastante).
    const mover = (cx: number, cy: number) => {
      if (!w || !h) return
      const agora = performance.now()
      const s = paraShader(cx, cy)
      cursor.alvoX = s.x
      cursor.alvoY = s.y
      cursor.alvoLuz = 1
      const ult = pts[0]
      const dtMs = ult ? agora - ult.nasc : 999
      if (ult && dtMs < 24) return
      const dt = Math.max(16, Math.min(dtMs, 120)) / 1000
      // velocidade (unidades do shader por segundo), limitada: um puxão forte não rasga o campo
      let vx = ult && dtMs < 200 ? (s.x - ult.x) / dt : 0
      let vy = ult && dtMs < 200 ? (s.y - ult.y) / dt : 0
      const v = Math.hypot(vx, vy)
      const max = 1.6
      if (v > max) {
        vx = (vx / v) * max
        vy = (vy / v) * max
      }
      pts.unshift({ x: s.x, y: s.y, vx: vx * 0.07, vy: vy * 0.07, nasc: agora })
      if (pts.length > N_PONTOS) pts.length = N_PONTOS
    }
    const aoMoverPonteiro = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return // o toque vem pelos eventos de touch (continuam durante a rolagem)
      mover(e.clientX, e.clientY)
    }
    const aoTocar = (e: TouchEvent) => {
      const tq = e.touches[0]
      if (tq) mover(tq.clientX, tq.clientY)
    }
    const apagar = () => {
      cursor.alvoLuz = 0
    }
    const aoSairDaJanela = (e: PointerEvent) => {
      if (e.relatedTarget === null) apagar()
    }
    const aoMudarVisibilidade = () => {
      if (document.hidden) parar()
      else iniciar()
    }
    const aoRedimensionar = () => {
      if (dimensionar() && reduzido) desenhar(inicioT + 20000)
    }
    const aoPerder = (e: Event) => {
      e.preventDefault() // permite restaurar
      perdido = true
      parar()
    }
    const aoRestaurar = () => {
      // O programa antigo morreu junto com o contexto: o jeito mais simples e seguro é cair no degradê estático.
      setSemWebgl(true)
    }

    dimensionar()
    if (reduzido) {
      desenhar(inicioT + 20000) // um quadro parado
    } else {
      iniciar()
    }

    const opcoes: AddEventListenerOptions = { passive: true }
    if (!reduzido) {
      window.addEventListener('pointermove', aoMoverPonteiro, opcoes)
      window.addEventListener('pointerdown', aoMoverPonteiro, opcoes)
      window.addEventListener('touchstart', aoTocar, opcoes)
      window.addEventListener('touchmove', aoTocar, opcoes)
      window.addEventListener('touchend', apagar, opcoes)
      document.addEventListener('pointerout', aoSairDaJanela, opcoes)
      document.addEventListener('visibilitychange', aoMudarVisibilidade)
    }
    window.addEventListener('resize', aoRedimensionar, opcoes)
    canvas.addEventListener('webglcontextlost', aoPerder)
    canvas.addEventListener('webglcontextrestored', aoRestaurar)

    return () => {
      parar()
      window.removeEventListener('pointermove', aoMoverPonteiro)
      window.removeEventListener('pointerdown', aoMoverPonteiro)
      window.removeEventListener('touchstart', aoTocar)
      window.removeEventListener('touchmove', aoTocar)
      window.removeEventListener('touchend', apagar)
      document.removeEventListener('pointerout', aoSairDaJanela)
      document.removeEventListener('visibilitychange', aoMudarVisibilidade)
      window.removeEventListener('resize', aoRedimensionar)
      canvas.removeEventListener('webglcontextlost', aoPerder)
      canvas.removeEventListener('webglcontextrestored', aoRestaurar)
      gl.deleteBuffer(buf)
      gl.deleteProgram(prog)
    }
  }, [reduzido])

  return (
    <div className={`fundo ${semWebgl ? 'fundo--estatico' : ''}`} aria-hidden="true">
      {!semWebgl && <canvas ref={canvasRef} className="fundo__fluido" />}
      <div className="fundo__veu" />
      <div className="fundo__mascara">
        <m.div className="fundo__malha fundo__malha--grande" style={reduzido ? undefined : { y: malhaGrandeY }} />
        <m.div className="fundo__malha" style={reduzido ? undefined : { y: malhaY }} />
      </div>
    </div>
  )
}
