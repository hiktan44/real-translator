import './index.css'
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import { IS_NATIVE } from './api.js'

// Native (Capacitor) uygulamada safe-area CSS kuralları için işaret sınıfı
if (IS_NATIVE) document.documentElement.classList.add('native-app')

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
