// The app's letters: Hanken Grotesk, or Gelasio in a look like a book. Android
// needs a separate file for each weight.
import { Gelasio_400Regular } from '@expo-google-fonts/gelasio/400Regular'
import { Gelasio_500Medium } from '@expo-google-fonts/gelasio/500Medium'
import { Gelasio_600SemiBold } from '@expo-google-fonts/gelasio/600SemiBold'
import { HankenGrotesk_300Light } from '@expo-google-fonts/hanken-grotesk/300Light'
import { HankenGrotesk_400Regular } from '@expo-google-fonts/hanken-grotesk/400Regular'
import { HankenGrotesk_500Medium } from '@expo-google-fonts/hanken-grotesk/500Medium'
import { HankenGrotesk_600SemiBold } from '@expo-google-fonts/hanken-grotesk/600SemiBold'
import { look } from './theme'

export const FONT_FILES = look.serif
  ? { Gelasio_400Regular, Gelasio_500Medium, Gelasio_600SemiBold }
  : { HankenGrotesk_300Light, HankenGrotesk_400Regular, HankenGrotesk_500Medium, HankenGrotesk_600SemiBold }

export function fontFor(weight = 400) {
  if (weight >= 600) return look.serif ? 'Gelasio_600SemiBold' : 'HankenGrotesk_600SemiBold'
  if (weight >= 500) return look.serif ? 'Gelasio_500Medium' : 'HankenGrotesk_500Medium'
  if (look.serif) return 'Gelasio_400Regular'
  return weight >= 400 ? 'HankenGrotesk_400Regular' : 'HankenGrotesk_300Light'
}
