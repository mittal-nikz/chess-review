// Hanken Grotesk throughout. Android needs a separate file for each weight.
import { HankenGrotesk_300Light } from '@expo-google-fonts/hanken-grotesk/300Light'
import { HankenGrotesk_400Regular } from '@expo-google-fonts/hanken-grotesk/400Regular'
import { HankenGrotesk_500Medium } from '@expo-google-fonts/hanken-grotesk/500Medium'
import { HankenGrotesk_600SemiBold } from '@expo-google-fonts/hanken-grotesk/600SemiBold'

export const FONT_FILES = {
  HankenGrotesk_300Light,
  HankenGrotesk_400Regular,
  HankenGrotesk_500Medium,
  HankenGrotesk_600SemiBold,
}

export function fontFor(weight = 400) {
  if (weight >= 600) return 'HankenGrotesk_600SemiBold'
  if (weight >= 500) return 'HankenGrotesk_500Medium'
  return weight >= 400 ? 'HankenGrotesk_400Regular' : 'HankenGrotesk_300Light'
}
