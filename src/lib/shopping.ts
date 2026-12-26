import type { ShoppingItem } from '../types'
import { fold } from './text'

export function createCustomShoppingItem(label: string): ShoppingItem {
  const clean = label.trim()
  return {
    id: `custom:${fold(clean)}:${Date.now()}`,
    label: clean,
    checked: false,
    custom: true,
  }
}
