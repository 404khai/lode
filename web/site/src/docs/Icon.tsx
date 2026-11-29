import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowLeft02Icon,
  ArrowRight02Icon,
  ArrowTurnBackwardIcon,
  ArrowUpDownIcon,
  ArrowUpRight01Icon,
  Search01Icon,
} from '@hugeicons/core-free-icons'

/** Hugeicons (free set), as on Graft's docs. One name per meaning. */
const ICONS = {
  'arrow-right': ArrowRight02Icon,
  'arrow-left': ArrowLeft02Icon,
  external: ArrowUpRight01Icon,
  'up-down': ArrowUpDownIcon,
  enter: ArrowTurnBackwardIcon,
  search: Search01Icon,
} as const

export type IconName = keyof typeof ICONS

export function Icon({ name, size = 16 }: { name: IconName; size?: number }) {
  return <HugeiconsIcon icon={ICONS[name]} size={size} strokeWidth={1.8} className="icon" aria-hidden="true" />
}
