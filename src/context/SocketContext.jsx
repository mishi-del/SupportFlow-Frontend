import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Connect to server (proxied by Vite or direct port 5000 in dev)
    const socketInstance = io(window.location.origin, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socketInstance.on('connect', () => {
      console.log('[Socket] Connected to server, ID:', socketInstance.id);
      setIsConnected(true);

      if (isAuthenticated && user?.id) {
        socketInstance.emit('join-user-room', user.id);
      }
    });

    socketInstance.on('disconnect', () => {
      console.log('[Socket] Disconnected from server');
      setIsConnected(false);
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, []);

  // When user logs in/out, rejoin user room
  useEffect(() => {
    if (socket && isConnected && isAuthenticated && user?.id) {
      socket.emit('join-user-room', user.id);
    }
  }, [socket, isConnected, isAuthenticated, user]);

  const joinTicketRoom = (ticketId) => {
    if (socket && isConnected && ticketId) {
      socket.emit('join-ticket-room', ticketId);
    }
  };

  const leaveTicketRoom = (ticketId) => {
    if (socket && isConnected && ticketId) {
      socket.emit('leave-ticket-room', ticketId);
    }
  };

  const emitTyping = (ticketId, userName) => {
    if (socket && isConnected && ticketId) {
      socket.emit('typing', { ticketId, userName });
    }
  };

  const emitStopTyping = (ticketId) => {
    if (socket && isConnected && ticketId) {
      socket.emit('stop-typing', { ticketId });
    }
  };

  return (
    <SocketContext.Provider
      value={{
        socket,
        isConnected,
        joinTicketRoom,
        leaveTicketRoom,
        emitTyping,
        emitStopTyping,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};
