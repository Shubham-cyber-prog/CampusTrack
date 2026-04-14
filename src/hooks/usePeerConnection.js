import { useState, useEffect, useRef, useCallback } from 'react';
import Peer from 'peerjs';

export const usePeerConnection = (role, driverCodeToConnect) => {
  const [peerId, setPeerId] = useState(null); // Driver's code
  const [connectionStatus, setConnectionStatus] = useState('disconnected'); 
  const [remoteLocation, setRemoteLocation] = useState(null);
  const [error, setError] = useState(null);
  const peerRef = useRef(null);
  const connRef = useRef(null);

  useEffect(() => {
    if (!role) return;

    let id = undefined;
    if (role === 'driver') {
      id = Math.random().toString(36).substring(2, 8).toUpperCase();
    }

    const peer = new Peer(id);
    peerRef.current = peer;

    peer.on('open', (currentId) => {
      setPeerId(currentId);
      if (role === 'student' && driverCodeToConnect) {
        setConnectionStatus('connecting');
        const conn = peer.connect(driverCodeToConnect);
        setupConnection(conn);
      }
    });

    peer.on('error', (err) => {
       setError(err.type + ": " + err.message);
       setConnectionStatus('disconnected');
    });

    if (role === 'driver') {
      peer.on('connection', (conn) => {
        setupConnection(conn);
      });
    }

    return () => {
      if (peerRef.current) {
        peerRef.current.destroy();
      }
    };
  }, [role, driverCodeToConnect]);

  const setupConnection = (conn) => {
    connRef.current = conn;
    
    conn.on('open', () => {
      setConnectionStatus('connected');
      setError(null);
    });

    conn.on('data', (data) => {
      if (data.type === 'location') {
        setRemoteLocation(data.payload);
      }
    });

    conn.on('close', () => {
      setConnectionStatus('disconnected');
      setRemoteLocation(null);
      connRef.current = null;
    });
  };

  const sendLocation = useCallback((location) => {
    if (connRef.current && connectionStatus === 'connected' && location.latitude) {
      connRef.current.send({
        type: 'location',
        payload: {
          latitude: location.latitude,
          longitude: location.longitude,
          heading: location.heading,
          speed: location.speed,
        }
      });
    }
  }, [connectionStatus]);

  return { peerId, connectionStatus, remoteLocation, sendLocation, peerError: error };
};
