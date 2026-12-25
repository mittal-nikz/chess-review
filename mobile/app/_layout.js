import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { ReviewProvider, UserProvider } from '../src/state'
import { colors } from '../src/theme'

export default function Layout() {
  return (
    <SafeAreaProvider>
      <UserProvider>
        <ReviewProvider>
          <StatusBar style="light" />
          <Stack
            screenOptions={{
              headerStyle: { backgroundColor: colors.bg },
              headerTintColor: colors.text,
              headerTitleStyle: { fontWeight: '700', fontSize: 18 },
              headerTitleAlign: 'center',
              headerShadowVisible: false,
              contentStyle: { backgroundColor: colors.bg },
              animation: 'slide_from_right',
            }}
          >
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="report" options={{ title: 'Game report' }} />
            <Stack.Screen name="board" options={{ title: 'Review' }} />
          </Stack>
        </ReviewProvider>
      </UserProvider>
    </SafeAreaProvider>
  )
}
