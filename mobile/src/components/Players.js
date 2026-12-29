// Everyone who uses the app on this phone. Tap a name to switch, or add one.
import { useState } from 'react'
import { Modal, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native'
import Avatar from './Avatar'
import Button from './Button'
import { CheckIcon, PlusIcon, RemoveIcon } from './Icons'
import Press from './Press'
import Text from './Text'
import { fontFor } from '../fonts'
import { useUser } from '../state'
import { colors, round } from '../theme'
import { useSignIn } from '../useSignIn'

const PICTURE = 42

function Player({ player, chosen, editing, onPress, onRemove }) {
  const { name, avatar, rating } = player
  return (
    <View style={styles.row}>
      <Press
        style={styles.who}
        onPress={onPress}
        disabled={editing}
        accessibilityRole="button"
        accessibilityLabel={`${name}${chosen ? ', chosen' : ''}`}
      >
        <Avatar name={name} url={avatar} size={PICTURE} radius={PICTURE / 2} />
        <View style={styles.words}>
          <Text style={styles.name} numberOfLines={1}>
            {name}
          </Text>
          {rating && (
            <Text number style={styles.rating}>
              {rating}
            </Text>
          )}
        </View>
        {chosen && !editing && <CheckIcon size={22} color={colors.accent} />}
      </Press>
      {editing && (
        <Press style={styles.remove} onPress={onRemove} accessibilityRole="button" accessibilityLabel={`Remove ${name}`}>
          <RemoveIcon size={18} color={colors.loss} />
        </Press>
      )}
    </View>
  )
}

function Add() {
  const [open, setOpen] = useState(false)
  const { value, setValue, ready, checking, problem, submit } = useSignIn()
  if (!open) {
    return (
      <Press style={styles.who} onPress={() => setOpen(true)} accessibilityRole="button">
        <View style={styles.plus}>
          <PlusIcon size={20} color={colors.accent} />
        </View>
        <Text style={[styles.name, { color: colors.accent }]}>Add a username</Text>
      </Press>
    )
  }
  return (
    <View style={styles.adding}>
      <View style={styles.form}>
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={setValue}
          onSubmitEditing={submit}
          placeholder="chess.com username"
          placeholderTextColor={colors.muted}
          autoFocus
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="go"
          accessibilityLabel="chess.com username"
        />
        <Button height={48} style={styles.add} label={checking ? '…' : 'Add'} disabled={!ready} onPress={submit} />
      </View>
      {problem && <Text style={styles.problem}>{problem}</Text>}
    </View>
  )
}

export default function Players({ top, onClose }) {
  const { username, players, signIn, removePlayer } = useUser()
  const [editing, setEditing] = useState(false)
  return (
    <Modal transparent statusBarTranslucent navigationBarTranslucent animationType="fade" onRequestClose={onClose}>
      {/* At the top, so the keyboard never covers it. */}
      <Pressable style={[styles.backdrop, { paddingTop: top }]} onPress={onClose} accessibilityLabel="Close">
        <Pressable style={styles.card} accessible={false}>
          <View style={styles.head}>
            <Text style={styles.title}>Who’s playing?</Text>
            <Press onPress={() => setEditing(!editing)} hitSlop={12} accessibilityRole="button">
              <Text style={styles.link}>{editing ? 'Done' : 'Edit'}</Text>
            </Press>
          </View>
          <ScrollView style={styles.list} keyboardShouldPersistTaps="handled">
            {players.map((player) => {
              const chosen = player.name === username
              return (
                <Player
                  key={player.name}
                  player={player}
                  chosen={chosen}
                  editing={editing}
                  onPress={() => {
                    onClose()
                    if (!chosen) signIn(player.name)
                  }}
                  onRemove={() => removePlayer(player.name, chosen)}
                />
              )
            })}
          </ScrollView>
          {!editing && <Add />}
        </Pressable>
      </Pressable>
    </Modal>
  )
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, paddingHorizontal: 14, backgroundColor: 'rgba(12, 18, 22, 0.4)' },
  card: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 12, borderRadius: round(24), backgroundColor: colors.card, elevation: 8 },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  title: { fontSize: 21, lineHeight: 27, fontWeight: 500, letterSpacing: -0.3 },
  link: { color: colors.accent, fontSize: 15, fontWeight: 600 },
  list: { flexGrow: 0, maxHeight: 330 },
  row: { flexDirection: 'row', alignItems: 'center' },
  who: { flex: 1, flexGrow: 1, minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 14 },
  words: { flex: 1 },
  name: { fontSize: 17, lineHeight: 23, fontWeight: 500 },
  rating: { color: colors.muted, fontSize: 14, lineHeight: 19 },
  remove: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginRight: -10 },
  plus: { width: PICTURE, height: PICTURE, borderRadius: PICTURE / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.soft },
  adding: { gap: 8, paddingVertical: 10 },
  form: { flexDirection: 'row', gap: 10 },
  input: {
    flex: 1,
    height: 48,
    paddingHorizontal: 18,
    borderRadius: round(24),
    backgroundColor: colors.soft,
    color: colors.ink,
    fontFamily: fontFor(500),
    fontSize: 16,
    outlineStyle: 'none',
  },
  add: { minWidth: 84, paddingHorizontal: 16 },
  problem: { color: colors.loss, fontSize: 14.5, lineHeight: 20 },
})
