import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './app/App.tsx'
import './styles/globals.css'
import './styles/decisions.css'

const root = document.getElementById('root')
if (!root) throw new Error('В index.html отсутствует элемент #root')

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
