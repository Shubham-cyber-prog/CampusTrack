import { useEffect, useState, useRef } from 'react';
import Peer from 'peerjs';

export const usePeer = (role, initialCode = null) => {
  const [peerInstance, setPeerInstance] = useState(null);
  const [connection, setConnection] = useState(null);
  const [code, setCode] = useState(initialCode);
  const [peerLocation, setPeerLocation] = useState(null);
  const [status, setStatus] = useState('disconnected'); // disconnected, connecting, connected, error
  const [errorStr, setErrorStr] = useState(null);

  useEffect(() => {
    // Only initialize Peer when we have a clear role.
    if (!role) return;

    const peerConfig = {
      config: {
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' },
          { urls: 'stun:global.stun.twilio.com:3478' }
        ]
      }
    };

    let peer;
    if (role === 'driver') {
      const randomCode = Math.random().toString(36).substring(2, 8).toUpperCase();
      setCode(randomCode);
      peer = new Peer(randomCode, peerConfig); // Create peer with specific ID and STUN
    } else if (role === 'student') {
      peer = new Peer(undefined, peerConfig); // Random ID for student with STUN
    }

    if (!peer) return;

    peer.on('open', (id) => {
      setPeerInstance(peer);
      setStatus(role === 'driver' ? 'waiting' : 'disconnected');
      
      if (role === 'student' && initialCode) {
        connectToDriver(peer, initialCode);
      }
    });

    peer.on('connection', (conn) => {
      // Driver receives connection from student
      setStatus('connected');
      setConnection(conn);
      setupConnectionListeners(conn);
    });

    peer.on('error', (err) => {
      console.error(err);
      setErrorStr(err.message);
      setStatus('error');
    });

    return () => {
      peer.destroy();
    };
  }, [role, initialCode]);

  const connectToDriver = (peer, targetCode) => {
    setStatus('connecting');
    const conn = peer.connect(targetCode);
    setConnection(conn);
    setupConnectionListeners(conn);
  };

  const manuallyConnectStudent = (targetCode) => {
    if (peerInstance && role === 'student') {
      setCode(targetCode);
      connectToDriver(peerInstance, targetCode);
    }
  };

  const setupConnectionListeners = (conn) => {
    conn.on('open', () => {
      setStatus('connected');
    });

    conn.on('data', (data) => {
      // Expecting { latitude, longitude, ... } from the other peer
      if (data && data.latitude) {
        setPeerLocation(data);
      }
    });

    conn.on('close', () => {
      setStatus('disconnected');
    });

    conn.on('error', (err) => {
      console.error(err);
      setErrorStr(err.message);
      setStatus('error');
    });
  };

  const sendLocation = (locationObj) => {
    if (connection && status === 'connected') {
      connection.send(locationObj);
    }
  };

  return { peerInstance, connection, code, peerLocation, status, error: errorStr, sendLocation, manuallyConnectStudent };
};
