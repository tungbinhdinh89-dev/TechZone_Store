import { createContext, useContext } from "react"

export const PortalContext = createContext(false)
export const usePortal = () => useContext(PortalContext)
export default PortalContext
