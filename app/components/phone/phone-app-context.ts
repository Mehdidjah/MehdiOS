import { createContext, useContext } from 'react'

interface PhoneAppContextValue {
  /** Whether the app is the one on the screen, and not in the background. */
  isForeground: boolean
}

export const PhoneAppContext = createContext<PhoneAppContextValue>({
  isForeground: true,
})

/** The phone app around the calling component. */
export const usePhoneApp = () => useContext(PhoneAppContext)
