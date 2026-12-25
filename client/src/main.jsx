import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { Capacitor } from '@capacitor/core'
import { App as NativeApp } from '@capacitor/app'

// In the Android app, Back steps to the previous screen, and leaves the app
// from the first one.
if (Capacitor.isNativePlatform()) {
  NativeApp.addListener('backButton', ({ canGoBack }) =>
    canGoBack ? window.history.back() : NativeApp.exitApp()
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
