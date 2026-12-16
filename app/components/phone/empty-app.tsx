/** Stands in for folders that only the desktop can show. */
export function EmptyApp() {
  return (
    <p className="flex h-full items-center justify-center px-10 text-center text-[17px] text-(--ios-secondary)">
      This folder opens on a larger screen.
    </p>
  )
}
