import { Screen } from '@/app/components/phone/ui/screen'
import { TerminalSession } from '.'

export function PhoneTerminal() {
  return (
    <Screen className="flex min-h-full flex-col" title="Terminal">
      <TerminalSession />
    </Screen>
  )
}
