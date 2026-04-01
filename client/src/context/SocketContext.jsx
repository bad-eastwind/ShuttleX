import { createContext, useContext, useEffect, useRef } from 'react'
import { io } from 'socket.io-client'
import useAuthStore from './authStore'

const SocketContext = createContext(null)

export const SocketProvider = ({ children }) => {
  const socketRef = useRef(null)
  const { token } = useAuthStore()

  useEffect(() => {
    socketRef.current = io('/', {
      auth: { token },
      transports: ['websocket'],
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    })

    socketRef.current.on('connect', () => console.log('🔌 Socket connected'))
    socketRef.current.on('disconnect', (r) => console.log('🔌 Socket disconnected:', r))

    return () => {
      socketRef.current?.disconnect()
    }
  }, [token])

  return (
    <SocketContext.Provider value={socketRef}>
      {children}
    </SocketContext.Provider>
  )
}

export const useSocket = () => useContext(SocketContext)
