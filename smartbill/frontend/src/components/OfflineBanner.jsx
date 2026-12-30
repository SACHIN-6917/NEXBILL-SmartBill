import { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

export default function OfflineBanner() {
  const [offline, setOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const onOffline = () => setOffline(true);
    const onOnline = () => setOffline(false);
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    return () => {
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
    };
  }, []);

  if (!offline) return null;

  return (
    <div className="bg-warning text-white text-xs font-medium px-4 py-2 flex items-center justify-center gap-2 no-print">
      <WifiOff className="w-4 h-4" />
      <span>You are offline. Saving is disabled until connection is restored; your typed data is kept.</span>
    </div>
  );
}
