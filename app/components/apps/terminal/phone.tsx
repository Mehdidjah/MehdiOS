import { TitledScreen } from '@/app/components/phone/ui/titled-screen'
import { Terminal } from '.'

export function PhoneTerminal() {
  return (
    <TitledScreen title="Terminal">
      <Terminal />
    </TitledScreen>
  )
}
