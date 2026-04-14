import { useState, useEffect, useRef, useCallback } from 'react';
import Peer from 'peerjs';

export const usePeerConnection = (role, driverCodeToConnect) => {
  const [peerId, setPeerId] = useState(null);
  const [connectionStatus, setConnectionStatus] = useState('disconnected');
  const [remoteLocation, setRemoteLocation] = useState(null); // for student: driver's location
  const [studentLocations, setStudentLocations] = useState({}); // for driver: { peerId: locationPayload }
  const [error, setError] = useState(null);
  const [connectedCount, setConnectedCount] = useState(0);
  const [notification, setNotification] = useState(null);
  const [myColorIndex, setMyColorIndex] = useState(0); // student's assigned color index
  const [crowdStatus, setCrowdStatus] = useState('empty'); // 'empty', 'medium', 'full'
  const [sosAlert, setSosAlert] = useState(null); // driver receiving SOS
  const [driverMessage, setDriverMessage] = useState(null); // driver receiving student message
  // Track color assignment index for the driver side
  const colorCounterRef = useRef(0);

  const peerRef = useRef(null);
  // For driver: Map of peerId -> connection (supports multiple students)
  const connectionsRef = useRef(new Map());
  // For driver: Map of peerId -> assigned colorIndex
  const colorMapRef = useRef(new Map());
  // For student: single connection to the driver
  const studentConnRef = useRef(null);


  // ── Driver: accept a student connection ──
  function setupDriverConnection(conn) {
    conn.on('open', () => {
      // Assign a stable color index to this student
      const colorIndex = colorCounterRef.current++;
      colorMapRef.current.set(conn.peer, colorIndex);
      connectionsRef.current.set(conn.peer, conn);
      setConnectedCount(connectionsRef.current.size);
      setConnectionStatus('connected');
      setError(null);
      // Tell the student their assigned color index and initial crowd status
      try {
        conn.send({ type: 'welcome', colorIndex, crowdStatus });
      } catch { /* swallow */ }
    });

    conn.on('data', (data) => {
      if (data.type === 'location') {
        const studentId = conn.peer;
        const colorIndex = colorMapRef.current.get(studentId) ?? 0;
        // Bake colorIndex into the stored payload so MapView can pick the right icon
        setStudentLocations(prev => ({
          ...prev,
          [studentId]: { ...data.payload, colorIndex, isSOS: data.payload.isSOS },
        }));
        setRemoteLocation(data.payload);
      }
      if (data.type === 'sos') {
        setSosAlert({ studentId: conn.peer, location: data.payload, timestamp: Date.now() });
      }
      if (data.type === 'student_message') {
        setDriverMessage({ studentId: conn.peer, text: data.payload.text, location: data.payload.location, timestamp: Date.now() });
      }
    });

    conn.on('close', () => {
      const studentId = conn.peer;
      connectionsRef.current.delete(studentId);
      colorMapRef.current.delete(studentId);
      setConnectedCount(connectionsRef.current.size);
      // Remove this student's location marker
      setStudentLocations(prev => {
        const next = { ...prev };
        delete next[studentId];
        return next;
      });
      if (connectionsRef.current.size === 0) {
        setConnectionStatus('disconnected');
        setRemoteLocation(null);
      }
    });
  };

  // ── Student: connect to the driver ──
  function setupStudentConnection(conn) {
    studentConnRef.current = conn;

    conn.on('open', () => {
      setConnectionStatus('connected');
      setError(null);
    });

    conn.on('data', (data) => {
      if (data.type === 'welcome') {
        // Store the color index assigned by the driver
        setMyColorIndex(data.colorIndex);
        if (data.crowdStatus) setCrowdStatus(data.crowdStatus);
      }
      if (data.type === 'location') {
        setRemoteLocation(data.payload);
      }
      if (data.type === 'notification') {
        setNotification(data.payload);
      }
      if (data.type === 'crowdStatus') {
        setCrowdStatus(data.payload);
      }
    });

    conn.on('close', () => {
      setConnectionStatus('disconnected');
      setRemoteLocation(null);
      studentConnRef.current = null;
    });
  };

  // ── Send location to all peers ──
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
        setupStudentConnection(conn);
      }
    });

    peer.on('error', (err) => {
      setError(err.type + ': ' + err.message);
      setConnectionStatus('disconnected');
    });

    // Driver listens for ALL incoming connections
    if (role === 'driver') {
      peer.on('connection', (conn) => {
        setupDriverConnection(conn);
      });
    }

    return () => {
      connectionsRef.current.forEach(c => { try { c.close(); } catch { /* ignore */ } });
      connectionsRef.current.clear();
      if (studentConnRef.current) { try { studentConnRef.current.close(); } catch { /* ignore */ } }
      if (peerRef.current) { peerRef.current.destroy(); }
    };
  }, [role, driverCodeToConnect]);

  const sendLocation = useCallback((location) => {
    if (!location.latitude) return;
    const msg = {
      type: 'location',
      payload: {
        latitude: location.latitude,
        longitude: location.longitude,
        heading: location.heading,
        speed: location.speed,
      },
    };

    if (role === 'driver') {
      // Broadcast to ALL connected students
      connectionsRef.current.forEach((conn) => {
        try { conn.send(msg); } catch { /* swallow */ }
      });
    } else if (studentConnRef.current) {
      try { studentConnRef.current.send(msg); } catch { /* swallow */ }
    }
  }, [role]);

  // ── Driver: broadcast a notification to all students ──
  const sendNotification = useCallback((text) => {
    if (role !== 'driver' || !text) return;
    const msg = {
      type: 'notification',
      payload: { text, timestamp: Date.now() },
    };
    connectionsRef.current.forEach((conn) => {
      try { conn.send(msg); } catch { /* swallow */ }
    });
  }, [role]);

  // ── Student: dismiss notification ──
  const clearNotification = useCallback(() => setNotification(null), []);

  const clearSosAlert = useCallback(() => setSosAlert(null), []);

  // ── Driver: broadcast crowd status ──
  const sendCrowdStatus = useCallback((status) => {
    if (role !== 'driver') return;
    setCrowdStatus(status);
    const msg = { type: 'crowdStatus', payload: status };
    connectionsRef.current.forEach((conn) => {
      try { conn.send(msg); } catch { /* swallow */ }
    });
  }, [role]);

  // ── Student: send SOS ──
  const sendSOS = useCallback((locationToShare) => {
    if (role !== 'student' || !studentConnRef.current) return;
    const msg = { type: 'sos', payload: locationToShare };
    try { studentConnRef.current.send(msg); } catch { /* ignore */ }
  }, [role]);

  // ── Student: send direct message ──
  const sendStudentMessage = useCallback((text, locationToAttach) => {
    if (role !== 'student' || !studentConnRef.current || !text) return;
    const msg = { type: 'student_message', payload: { text, location: locationToAttach } };
    try { studentConnRef.current.send(msg); } catch { /* ignore */ }
  }, [role]);

  const clearDriverMessage = useCallback(() => setDriverMessage(null), []);

  return {
    peerId,
    connectionStatus,
    remoteLocation,
    studentLocations,
    connectedCount,
    myColorIndex,
    notification,
    crowdStatus,
    sosAlert,
    driverMessage,
    sendLocation,
    sendNotification,
    clearNotification,
    sendCrowdStatus,
    sendSOS,
    sendStudentMessage,
    clearSosAlert,
    clearDriverMessage,
    peerError: error,
  };
};
