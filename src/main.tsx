import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'

console.log('YatraGenie is starting...');
// alert('YatraGenie is loading...');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
