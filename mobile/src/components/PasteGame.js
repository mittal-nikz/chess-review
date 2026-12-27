// Where you paste the moves of a game, or a position.
import { useState } from 'react'
import { Modal, Pressable, StyleSheet, TextInput, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Button from './Button'
import Text from './Text'
import { fontFor } from '../fonts'
import { readPasted } from '../position'
import { colors, round } from '../theme'

export default function PasteGame({ onClose, onRead }) {
  const insets = useSafeAreaInsets()
  const [text, setText] = useState('')
  const [problem, setProblem] = useState(null)
  function open() {
    const { problem: trouble, ...found } = readPasted(text)
    if (trouble) return setProblem(trouble)
    onClose()
    onRead(found)
  }
  return (
    <Modal transparent statusBarTranslucent navigationBarTranslucent animationType="fade" onRequestClose={onClose}>
      {/* At the top, so the keyboard never covers it. */}
      <Pressable style={[styles.backdrop, { paddingTop: insets.top + 12 }]} onPress={onClose} accessibilityLabel="Close">
        <Pressable style={styles.card} accessible={false}>
          <Text style={styles.title}>Paste a game</Text>
          <Text style={styles.body}>Copy the moves (PGN) or a position (FEN) somewhere else. Then hold your finger below and choose Paste.</Text>
          <TextInput
            style={styles.input}
            value={text}
            onChangeText={(next) => {
              setText(next)
              setProblem(null)
            }}
            placeholder="1. e4 e5 2. Nf3 Nc6 …"
            placeholderTextColor={colors.muted}
            multiline
            autoFocus
            autoCapitalize="none"
            autoCorrect={false}
            textAlignVertical="top"
            accessibilityLabel="The game or position"
          />
          {problem && <Text style={styles.problem}>{problem}</Text>}
          <View style={styles.buttons}>
            <Button look="soft" height={48} label="Cancel" style={styles.fill} onPress={onClose} />
            <Button height={48} label="Open it" style={styles.fill} disabled={!text.trim()} onPress={open} />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  )
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, paddingHorizontal: 14, backgroundColor: 'rgba(12, 18, 22, 0.4)' },
  card: { gap: 12, padding: 20, borderRadius: round(24), backgroundColor: colors.card, elevation: 8 },
  title: { fontSize: 21, lineHeight: 27, fontWeight: 500, letterSpacing: -0.3 },
  body: { color: colors.muted, fontSize: 15, lineHeight: 21 },
  input: {
    height: 120,
    padding: 14,
    borderRadius: round(16),
    backgroundColor: colors.soft,
    color: colors.ink,
    fontFamily: fontFor(400),
    fontSize: 15.5,
    outlineStyle: 'none',
  },
  problem: { color: colors.loss, fontSize: 14.5, lineHeight: 20 },
  buttons: { flexDirection: 'row', gap: 10, marginTop: 2 },
  fill: { flex: 1 },
})
