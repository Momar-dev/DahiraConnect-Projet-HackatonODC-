import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { DahiraProvider } from './context/DahiraContext'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <DahiraProvider>
      <App />
    </DahiraProvider>
  </StrictMode>,
)
