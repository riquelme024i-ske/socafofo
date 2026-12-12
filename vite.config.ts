import { resolve } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

/*
 * CSP em <meta>, só no build. No `npm run dev` o Vite injeta <style> e usa WebSocket (HMR),
 * que essa política bloquearia. Em produção a mesma política também vem do public/_headers
 * (lá com frame-ancestors, que não funciona em <meta>). Se trocar aqui, troque lá também.
 */
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "font-src 'self'",
  "img-src 'self' data:",
  "connect-src 'none'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
  "manifest-src 'self'",
  "media-src 'none'",
  "worker-src 'none'",
  "frame-src 'none'",
].join('; ')

function cspNoBuild(): Plugin {
  return {
    name: 'socafofo-csp-meta',
    apply: 'build',
    // Logo depois do <meta charset>, antes de qualquer script ou folha de estilo.
    transformIndexHtml(html) {
      const charset = '<meta charset="utf-8" />'
      if (!html.includes(charset)) throw new Error('socafofo-csp-meta: <meta charset="utf-8" /> não encontrado')
      return html.replace(charset, `${charset}\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />`)
    },
  }
}

/*
 * Preload das duas fontes que aparecem logo no hero (Anton 400 e Barlow 500, subconjunto latino),
 * para reduzir a troca de fonte (FOUT). Os nomes têm hash, então o plugin acha os arquivos no bundle.
 */
const FONTES_PRELOAD = [/^anton-latin-400-normal-.*\.woff2$/, /^barlow-latin-500-normal-.*\.woff2$/]

function preloadFontes(): Plugin {
  return {
    name: 'socafofo-preload-fontes',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(_html, ctx) {
        if (!ctx.bundle) return
        const arquivos = Object.keys(ctx.bundle)
        return FONTES_PRELOAD.flatMap((padrao) => {
          const arquivo = arquivos.find((f) => padrao.test(f.split('/').pop() ?? ''))
          if (!arquivo) throw new Error(`socafofo-preload-fontes: fonte ${padrao} não encontrada no bundle`)
          return [
            {
              tag: 'link',
              attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: `./${arquivo}`, crossorigin: '' },
              injectTo: 'head' as const,
            },
          ]
        })
      },
    },
  }
}

export default defineConfig({
  // Caminhos relativos: o site funciona na raiz (Netlify) e em subpasta (GitHub Pages: usuario.github.io/socafofo/).
  base: './',
  plugins: [react(), tailwindcss(), cspNoBuild(), preloadFontes()],
  build: {
    // Nada de data: para fontes/imagens importadas: font-src é só 'self'.
    assetsInlineLimit: 0,
    // O polyfill de modulepreload usa fetch(), e a CSP tem connect-src 'none'.
    modulePreload: { polyfill: false },
    rolldownOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        privacidade: resolve(import.meta.dirname, 'privacidade.html'),
      },
      output: {
        // A folha de estilo única sai como estilos-[hash].css (sem isso o Rolldown a batizava com o nome de um componente).
        assetFileNames: (info) =>
          (info.names ?? []).some((n) => n.endsWith('.css')) ? 'assets/estilos-[hash][extname]' : 'assets/[name]-[hash][extname]',
        // React + Motion num pedaço só (compartilhado pelas duas páginas, fica em cache).
        codeSplitting: { groups: [{ name: 'vendor', test: /node_modules[\\/](react|react-dom|scheduler|motion|motion-dom|motion-utils|framer-motion)[\\/]/ }] },
      },
    },
  },
})
