import { List, Row, RowValue } from '@/app/components/ui/list'
import { author } from '@/app/data/author'
import { projects } from '@/app/data/projects'
import { useSelector } from '@/app/store'
import { useTheme } from 'next-themes'
import { themes } from './themes'
import { isSameWallpaper, wallpapers } from './wallpapers'

export function GeneralPanel() {
  const { theme = 'system' } = useTheme()
  const wallpaper = useSelector((state) => state.settings.wallpaper)

  const values = {
    Name: 'MehdiOS',
    'Made by': author.name,
    Projects: projects.length,
    Appearance: themes.find(({ id }) => id === theme)?.label,
    Wallpaper: wallpapers.find((option) => isSameWallpaper(option, wallpaper))
      ?.name,
  }

  return (
    <List footer="MehdiOS is a portfolio that looks like macOS on a computer and like iOS on a phone.">
      {Object.entries(values).map(([label, value]) => (
        <Row
          key={label}
          label={label}
          trailing={<RowValue>{value}</RowValue>}
        />
      ))}
    </List>
  )
}
