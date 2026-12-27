// Back, a quiet title and a menu, shared by the report and the review board.
import { memo, useState } from 'react'
import { Modal, Pressable, StyleSheet, View } from 'react-native'
import { useRouter } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Press from './Press'
import Text from './Text'
import { MoreIcon, PrevIcon } from './Icons'
import { colors, round } from '../theme'

export const BAR_HEIGHT = 48

function Menu({ items, onClose, top }) {
  return (
    <Modal transparent statusBarTranslucent navigationBarTranslucent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close menu">
        <View style={[styles.menu, { top }]}>
          {items.map(({ label, icon: Icon, onPress }) => (
            <Pressable
              key={label}
              style={styles.item}
              accessibilityRole="button"
              onPress={() => {
                onClose()
                onPress()
              }}
            >
              <Icon size={20} color={colors.accent} />
              <Text style={styles.itemText}>{label}</Text>
            </Pressable>
          ))}
        </View>
      </Pressable>
    </Modal>
  )
}

// `onBack` is for pages that have a step of their own to go back to.
export default memo(function TopBar({ title, light, items, onBack }) {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const [open, setOpen] = useState(false)
  const ink = light ? colors.onSky : colors.ink
  return (
    <View style={[styles.bar, { marginTop: insets.top }]}>
      <Press style={styles.icon} onPress={() => (onBack ? onBack() : router.back())} hitSlop={6} accessibilityLabel="Back">
        <PrevIcon size={24} color={ink} />
      </Press>
      <Text number style={[styles.title, light && { color: ink }]}>
        {title}
      </Text>
      <Press style={[styles.icon, !items && styles.nothing]} disabled={!items} onPress={() => setOpen(true)} hitSlop={6} accessibilityLabel="More">
        <MoreIcon size={24} color={ink} />
      </Press>
      {open && <Menu items={items} top={insets.top + BAR_HEIGHT} onClose={() => setOpen(false)} />}
    </View>
  )
})

const styles = StyleSheet.create({
  bar: { height: BAR_HEIGHT, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12 },
  nothing: { opacity: 0 },
  icon: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, textAlign: 'center', color: colors.muted, fontSize: 15 },
  backdrop: { flex: 1, backgroundColor: 'rgba(12, 18, 22, 0.28)' },
  menu: {
    position: 'absolute',
    right: 14,
    minWidth: 200,
    paddingVertical: 8,
    borderRadius: round(20),
    backgroundColor: colors.card,
    elevation: 6,
  },
  item: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 18, paddingVertical: 14 },
  itemText: { fontSize: 16 },
})
