import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import Transaction from './Transaction.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Transaction />
  </StrictMode>,
)
