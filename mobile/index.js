// `@expo/metro-runtime` must be the first import, for changes to show on web.
import '@expo/metro-runtime'
import { useEffect, useState } from 'react'
import { renderRootComponent } from 'expo-router/build/renderRootComponent'
import { applyLook } from './src/chooseLook'

// Nothing else may load before the look is known: see src/theme.js.
function Root() {
  const [App, setApp] = useState(null)
  useEffect(() => {
    applyLook().finally(() => setApp(() => require('expo-router/build/qualified-entry').App))
  }, [])
  return App && <App />
}

renderRootComponent(Root)
