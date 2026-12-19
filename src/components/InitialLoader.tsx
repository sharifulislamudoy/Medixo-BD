'use client';

import { useEffect, useState } from 'react';

export default function InitialLoader({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Hide the logo screen as soon as the page can be used (it used to always wait 1 second)
    const frame = requestAnimationFrame(() => setLoading(false));
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <>
      {children}
      {loading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white">
            <img src="/icons/icon-192.png" alt="Logo" className='h-auto'/>
        </div>
      )}
    </>
  );
}
