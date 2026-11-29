import type { CSSProperties } from 'react'

/** Lode's illustrations in public/art, as decoration that peeks in from an
 * edge (the counterpart of Graft's Flora). */
export type OreKind = 'crystal' | 'shard' | 'shards' | 'nugget' | 'pick' | 'lantern' | 'cart' | 'vein' | 'rock'

export function Ore({
  kind,
  className,
  style,
  sway = true,
}: {
  kind: OreKind
  className?: string
  style?: CSSProperties & { '--r'?: string; '--d'?: string }
  sway?: boolean
}) {
  return (
    <img
      className={`ore${sway ? ' ore-sway' : ''}${className ? ` ${className}` : ''}`}
      src={`/art/${kind}.svg`}
      alt=""
      aria-hidden="true"
      draggable={false}
      style={style}
    />
  )
}
