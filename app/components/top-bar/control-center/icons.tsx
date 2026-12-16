export function ControlCenterIcon({ className }: { className: string }) {
  return (
    <svg
      aria-hidden
      className={className}
      viewBox="0 0 29 29"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M7.5 13h14a5.5 5.5 0 0 0 0-11h-14a5.5 5.5 0 0 0 0 11Zm0-9h14a3.5 3.5 0 0 1 0 7h-14a3.5 3.5 0 0 1 0-7Zm0 6A2.5 2.5 0 1 0 5 7.5 2.5 2.5 0 0 0 7.5 10Zm14 6h-14a5.5 5.5 0 0 0 0 11h14a5.5 5.5 0 0 0 0-11Zm1.434 8a2.5 2.5 0 1 1 2.5-2.5 2.5 2.5 0 0 1-2.5 2.5Z" />
    </svg>
  )
}

export function DoubleRectangleIcon({ className }: { className: string }) {
  return (
    <div className={`relative ${className}`}>
      <div className="absolute inset-x-[2px] top-[1px] h-[12px] rounded-[3px] border border-current opacity-60" />
      <div className="absolute inset-x-0 bottom-0 h-[12px] rounded-[3px] border border-current" />
    </div>
  )
}

export function SmallSunIcon({ className }: { className: string }) {
  return (
    <div className={`relative ${className}`}>
      <div className="absolute inset-[3px] rounded-full bg-current" />
    </div>
  )
}

export function LargeSunIcon({ className }: { className: string }) {
  return (
    <div className={`relative ${className}`}>
      <div className="absolute inset-[1px] rounded-full border border-current" />
      <div className="absolute inset-[4px] rounded-full bg-current" />
    </div>
  )
}
