import { useState } from 'react'
import { KeyboardAvoidingView, StyleSheet, TextInput, View } from 'react-native'
import { StatusBar } from 'expo-status-bar'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Coach from './Coach'
import Press from './Press'
import { Gradient } from './Sky'
import Text from './Text'
import { useUser } from '../state'
import { fontFor } from '../fonts'
import { colors, look, round } from '../theme'

export default function Welcome() {
  const { setUsername } = useUser()
  const [value, setValue] = useState('')
  const insets = useSafeAreaInsets()
  const name = value.trim()
  const submit = () => name && setUsername(name)

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <Gradient id="welcome" stops={colors.sky} />
      <KeyboardAvoidingView behavior="padding" style={[styles.middle, { paddingTop: insets.top }]}>
        <Coach size={92} mood="happy" beat={Boolean(name)} />
        <Text style={styles.title}>Chess Review</Text>
        <Text style={styles.subtitle}>Review as many of your chess.com games as you like.</Text>
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={setValue}
          onSubmitEditing={submit}
          placeholder="chess.com username"
          placeholderTextColor={colors.muted}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="go"
        />
        <Press style={[styles.button, !name && styles.waiting]} disabled={!name} onPress={submit} accessibilityRole="button">
          <Text style={styles.buttonText}>Show my games</Text>
        </Press>
        <Text style={styles.note}>No password needed. Only your public games are read.</Text>
      </KeyboardAvoidingView>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  middle: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28 },
  title: { color: colors.onSky, fontSize: 40, lineHeight: 50, fontWeight: 300, letterSpacing: -1.2, marginTop: 20 },
  subtitle: { color: 'rgba(255, 255, 255, 0.88)', fontSize: 16, lineHeight: 23, textAlign: 'center', marginTop: 6 },
  input: {
    alignSelf: 'stretch',
    height: 56,
    marginTop: 30,
    borderRadius: round(28),
    backgroundColor: colors.card,
    color: colors.ink,
    fontFamily: fontFor(500),
    fontSize: 16.5,
    textAlign: 'center',
  },
  button: {
    alignSelf: 'stretch',
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    borderRadius: round(28),
    backgroundColor: look.dark ? colors.accent : colors.ink,
  },
  waiting: { opacity: 0.45 },
  buttonText: { color: look.dark ? colors.onAccent : colors.onSky, fontSize: 16.5, fontWeight: 600 },
  note: { color: 'rgba(255, 255, 255, 0.88)', fontSize: 13.5, textAlign: 'center', marginTop: 18 },
})
