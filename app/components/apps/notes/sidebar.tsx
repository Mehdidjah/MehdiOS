import { WindowControls } from '@/app/components/window/window-controls'
import { WindowDragArea } from '@/app/components/window/window-drag-area'
import { IconLayoutSidebarLeftCollapse } from '@tabler/icons-react'
import { folderSections, type NoteFolder } from './folders'
import type { Note } from './note'

function FolderButton({
  count,
  folder: { icon: Icon, name },
  isActive,
  onClick,
}: {
  count: number
  folder: NoteFolder
  isActive: boolean
  onClick: () => void
}) {
  return (
    <button
      aria-label={`${name}, ${count} notes`}
      className={`flex w-full items-center justify-center gap-2 rounded-lg px-2 py-1.5 text-[13px] font-medium transition md:justify-start md:px-3 ${
        isActive
          ? 'bg-amber-500/12 text-amber-600 dark:text-amber-400'
          : 'text-zinc-700 hover:bg-black/4 dark:text-zinc-300 dark:hover:bg-white/5'
      }`}
      onClick={onClick}
      type="button"
    >
      <Icon
        aria-hidden
        className={`size-4 shrink-0 ${
          isActive ? 'text-amber-500' : 'text-zinc-400 dark:text-zinc-500'
        }`}
        stroke={1.7}
      />
      <span className="hidden min-w-0 flex-1 truncate text-left md:block">
        {name}
      </span>
      <span className="hidden text-[11px] opacity-45 md:block">{count}</span>
    </button>
  )
}

export function Sidebar({
  activeFolder,
  notes,
  onHide,
  onSelectFolder,
}: {
  activeFolder: NoteFolder
  notes: Note[]
  onHide: () => void
  onSelectFolder: (folder: NoteFolder) => void
}) {
  return (
    <aside className="m-2 mr-0 flex w-[88px] shrink-0 flex-col overflow-hidden rounded-2xl border border-black/8 bg-[rgba(250,250,248,0.9)] shadow-sm md:w-52 dark:border-white/8 dark:bg-[rgba(37,37,37,0.9)]">
      <WindowDragArea className="flex h-[60px] shrink-0 items-center justify-center px-1 md:justify-between md:px-4">
        <WindowControls />
        <button
          aria-label="Hide Notes sidebar"
          className="hidden rounded-md p-1 text-zinc-500 transition hover:bg-black/5 hover:text-zinc-800 md:flex dark:text-zinc-400 dark:hover:bg-white/5 dark:hover:text-white"
          onClick={onHide}
          type="button"
        >
          <IconLayoutSidebarLeftCollapse className="size-4" stroke={1.7} />
        </button>
      </WindowDragArea>

      <nav
        aria-label="Notes folders"
        className="min-h-0 flex-1 scrollbar-none overflow-y-auto px-2 py-2"
      >
        {folderSections.map((section) => (
          <section className="mb-4 last:mb-0" key={section.name}>
            <h2 className="hidden px-3 pb-1 text-[10px] font-semibold tracking-[0.08em] text-zinc-400 uppercase md:block dark:text-zinc-500">
              {section.name}
            </h2>
            <div className="space-y-0.5">
              {section.folders.map((folder) => (
                <FolderButton
                  count={notes.filter(folder.matches).length}
                  folder={folder}
                  isActive={folder === activeFolder}
                  key={folder.name}
                  onClick={() => onSelectFolder(folder)}
                />
              ))}
            </div>
          </section>
        ))}
      </nav>
    </aside>
  )
}
