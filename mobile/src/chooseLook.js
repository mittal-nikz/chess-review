// Remembers which look you want. The app starts again to put it on.
import { reloadAppAsync } from 'expo'
import { loadLook, saveLook } from './storage'
import { wear } from './theme'

export const applyLook = async () => wear(await loadLook())

export async function chooseLook(id) {
  await saveLook(id)
  await reloadAppAsync()
}
