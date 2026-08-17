import type { CSSProperties } from 'react'

const Skeleton = ({ className = '', style }: { className?: string; style?: CSSProperties }) => (
  <div
    style={style}
    className={`animate-shimmer rounded-xl bg-[length:400px_100%] bg-[linear-gradient(90deg,#e2e7f0_25%,#f4f6fa_37%,#e2e7f0_63%)] ${className}`}
  />
)

export default Skeleton
