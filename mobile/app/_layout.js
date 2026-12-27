import { useEffect } from 'react'
import { SplashScreen, Stack } from 'expo-router'
import { useFonts } from 'expo-font'
import { NavigationBar } from 'expo-navigation-bar'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import Paper from '../src/components/Paper'
import { FONT_FILES, fontFor } from '../src/fonts'
import { GamesProvider, ReviewProvider, UserProvider } from '../src/state'
import { barStyle, colors, look } from '../src/theme'

// Keep the splash screen up until the fonts are ready, so text never jumps.
SplashScreen.preventAutoHideAsync()

export default function Layout() {
  const [loaded, failed] = useFonts(FONT_FILES)
  const ready = loaded || failed
  useEffect(() => {
    if (ready) SplashScreen.hideAsync()
  }, [ready])
  if (!ready) return null
  return (
    <SafeAreaProvider>
      <UserProvider>
        <GamesProvider>
        <ReviewProvider>
          {/* Dark buttons for light pages. The package's docs say the opposite of what it does. */}
          <NavigationBar style={barStyle()} />
          <Stack
            screenOptions={{
              headerStyle: { backgroundColor: colors.bg },
              headerTintColor: colors.ink,
              headerTitleStyle: { fontFamily: fontFor(500), fontSize: 18 },
              headerTitleAlign: 'center',
              headerShadowVisible: false,
              contentStyle: { backgroundColor: colors.bg },
              animation: 'slide_from_right',
            }}
          >
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="games" options={{ title: 'All games' }} />
            <Stack.Screen name="report" options={{ headerShown: false }} />
            <Stack.Screen name="learn" options={{ headerShown: false }} />
            <Stack.Screen name="looks" options={{ headerShown: false }} />
            <Stack.Screen name="lesson" options={{ headerShown: false }} />
            <Stack.Screen name="openings" options={{ headerShown: false }} />
            <Stack.Screen name="opening" options={{ headerShown: false }} />
            <Stack.Screen name="puzzles" options={{ headerShown: false }} />
            <Stack.Screen name="practice" options={{ headerShown: false }} />
            <Stack.Screen name="free" options={{ headerShown: false }} />
            <Stack.Screen name="board" options={{ headerShown: false, animation: 'fade' }} />
          </Stack>
          {look.paper && <Paper />}
        </ReviewProvider>
        </GamesProvider>
      </UserProvider>
    </SafeAreaProvider>
  )
}
