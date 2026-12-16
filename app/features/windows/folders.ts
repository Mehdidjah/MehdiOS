export interface Folder {
  id: string
  name: string
  status: 'close' | 'open' | 'minimize'
  placement: 'desktop' | 'taskbar'
  type: 'folder' | 'app'
}

const createFolder = (
  id: string,
  name: string,
  placement: Folder['placement'],
  type: Folder['type'] = 'folder'
): Folder => ({ id, name, placement, type, status: 'close' })

/** The apps and folders MehdiOS starts with, in dock order. */
export const folders: Folder[] = [
  createFolder('messages', 'Messages', 'taskbar'),
  createFolder('contact', 'Contacts', 'taskbar'),
  createFolder('inotes', 'Notes', 'taskbar'),
  createFolder('music', 'Music', 'taskbar'),
  createFolder('chrome', 'Safari', 'taskbar', 'app'),
  createFolder('calculator', 'Calculator', 'taskbar', 'app'),
  createFolder('projects', 'Projects', 'desktop'),
  createFolder('typing-master', 'Typing Master', 'desktop'),
  createFolder('terminal', 'Terminal', 'taskbar'),
  createFolder('settings', 'Settings', 'taskbar'),
  createFolder('trash', 'Trash', 'taskbar'),
]
