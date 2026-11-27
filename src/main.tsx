import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles/index.css'

try {
  const saved = localStorage.getItem('accessiui.theme')
  document.documentElement.dataset.theme = saved ? (JSON.parse(saved) as string) : 'dark'
} catch {
  document.documentElement.dataset.theme = 'dark'
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
