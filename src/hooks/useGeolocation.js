import { useState, useEffect, useRef, useCallback } from 'react';

export const useGeolocation = () => {
  const [location, setLocation] = useState({
    latitude: null,
    longitude: null,
    accuracy: null,
    speed: null,
    heading: null,
  });
  const [error, setError] = useState(null);
  const [isTracking, setIsTracking] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isHighAccuracy, setIsHighAccuracy] = useState(true);

  const watchIdRef = useRef(null);
  const fallbackTimerRef = useRef(null);

  const handlePosition = useCallback((pos) => {
    const { latitude, longitude, accuracy, speed, heading } = pos.coords;
    
    // Once we get a fix, we are no longer "loading" the initial fix
    setIsLoading(false);
    
    // Clear fallback timer if we got a high accuracy fix
    if (fallbackTimerRef.current) {
      clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }

    setLocation({
      latitude,
      longitude,
      accuracy,
      speed,
      heading,
    });
  }, []);

  const handleError = useCallback((err) => {
    console.warn('Geolocation Error:', err.message, '(Code:', err.code, ')');
    
    // If it's a timeout and we are in high accuracy mode, the fallback timer will handle it.
    // Otherwise, report the error.
    if (err.code !== 3) { // Code 3 is Timeout
      setError(err.message);
      setIsLoading(false);
    }
  }, []);

  const startTracking = useCallback(() => {
    if (!navigator.geolocation) {
      setError('Geolocation not supported');
      return;
    }

    // Reset state
    setIsTracking(true);
    setIsLoading(true);
    setError(null);
    setIsHighAccuracy(true);

    const startWatch = (highAccuracy) => {
      if (watchIdRef.current) navigator.geolocation.clearWatch(watchIdRef.current);
      
      const id = navigator.geolocation.watchPosition(handlePosition, handleError, {
        enableHighAccuracy: highAccuracy,
        maximumAge: 0,
        timeout: 10000,
      });
      watchIdRef.current = id;
    };

    // Attempt high accuracy tracking
    startWatch(true);

    // Set a fallback timer: if no fix in 7 seconds, revert to low accuracy
    fallbackTimerRef.current = setTimeout(() => {
      console.log('High accuracy GPS timed out. Falling back to standard positioning...');
      setIsHighAccuracy(false);
      startWatch(false);
    }, 7000);

  }, [handlePosition, handleError]);

  const stopTracking = useCallback(() => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    if (fallbackTimerRef.current) {
      clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
    setIsTracking(false);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null) navigator.geolocation.clearWatch(watchIdRef.current);
      if (fallbackTimerRef.current) clearTimeout(fallbackTimerRef.current);
    };
  }, []);

  return { location, error, isTracking, isLoading, isHighAccuracy, startTracking, stopTracking };
};
