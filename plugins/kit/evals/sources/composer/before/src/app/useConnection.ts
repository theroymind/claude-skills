import { useEffect, useState } from 'react';

export function useConnection() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isReconnecting, setIsReconnecting] = useState(false);

  useEffect(() => {
    function goOnline() {
      setIsOnline(true);
      setIsReconnecting(false);
    }
    function goOffline() {
      setIsOnline(false);
    }
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  function retry() {
    setIsReconnecting(true);
    fetch('/api/ping').then(
      () => {
        setIsOnline(true);
        setIsReconnecting(false);
      },
      () => setIsReconnecting(false),
    );
  }

  return { isOnline, isReconnecting, retry };
}
