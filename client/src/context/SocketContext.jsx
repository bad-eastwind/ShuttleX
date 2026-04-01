import { createContext, useContext, useEffect, useRef } from 'react'
import { io } from 'socket.io-client'
import useAuthStore from './authStore'

const SocketContext = createContext(null)

export function SocketProvider({ children }) {
  const socketRef = useRef(null)
  const { token } = useAuthStore()

  useEffect(() => {
    // Only attempt connection — never throw even if server is offline
    try {
      socketRef.current = io(window.location.origin, {
        auth: { token: token || '' },
        transports: ['websocket', 'polling'],
        reconnectionDelay: 2000,
        reconnectionAttempts: 3,
        timeout: 5000,
      })

      socketRef.current.on('connect', () =>
        console.log('%c🔌 Socket connected', 'color:#3b82f6')
      )
      socketRef.current.on('connect_error', (err) =>
        // Silently log — app works fine without real-time
        console.warn('Socket offline (backend not running):', err.message)
      )
    } catch (err) {
      console.warn('Socket init failed:', err.message)
    }

    return () => {
      try { socketRef.current?.disconnect() } catch {}
    }
  }, [token])

  return (
    <SocketContext.Provider value={socketRef}>
      {children}
    </SocketContext.Provider>
  )
}

export const useSocket = () => useContext(SocketContext)
