import { useState } from 'react'
import { Image, KeyboardAvoidingView, StyleSheet, Text, TextInput } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Press from './Press'
import { useUser } from '../state'
import { colors } from '../theme'

export default function Welcome() {
  const { setUsername } = useUser()
  const [value, setValue] = useState('')
  const [focused, setFocused] = useState(false)
  const insets = useSafeAreaInsets()
  const name = value.trim()
  const submit = () => name && setUsername(name)

  return (
    <KeyboardAvoidingView behavior="padding" style={[styles.screen, { paddingTop: insets.top }]}>
      <Image source={require('../../assets/icon.png')} style={styles.logo} />
      <Text style={styles.title}>Chess Review</Text>
      <Text style={styles.subtitle}>Review as many of your chess.com games as you like.</Text>
      <TextInput
        style={[styles.input, focused && styles.inputFocused]}
        value={value}
        onChangeText={setValue}
        onSubmitEditing={submit}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder="chess.com username"
        placeholderTextColor={colors.muted}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="go"
      />
      <Press style={[styles.button, !name && styles.buttonOff]} disabled={!name} onPress={submit}>
        <Text style={styles.buttonText}>Show my games</Text>
      </Press>
      <Text style={styles.note}>No password needed. Only your public games are read.</Text>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28 },
  logo: { width: 92, height: 92, borderRadius: 24 },
  title: { color: colors.text, fontSize: 30, fontWeight: '800', marginTop: 16 },
  subtitle: { color: colors.muted, fontSize: 16, textAlign: 'center', marginTop: 8 },
  input: {
    alignSelf: 'stretch',
    height: 54,
    marginTop: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: 17,
    textAlign: 'center',
  },
  inputFocused: { borderColor: colors.accent },
  button: {
    alignSelf: 'stretch',
    alignItems: 'center',
    marginTop: 14,
    paddingVertical: 15,
    borderRadius: 14,
    backgroundColor: colors.accent,
    borderBottomWidth: 4,
    borderBottomColor: colors.accentDark,
  },
  buttonOff: { opacity: 0.45 },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: '800' },
  note: { color: colors.muted, fontSize: 13, textAlign: 'center', marginTop: 16 },
})
