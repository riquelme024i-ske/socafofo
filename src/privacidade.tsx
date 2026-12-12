import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './estilos'
import PaginaPrivacidade from './components/PaginaPrivacidade'

const raiz = document.getElementById('root')
if (raiz) {
  createRoot(raiz).render(
    <StrictMode>
      <PaginaPrivacidade />
    </StrictMode>,
  )
}
