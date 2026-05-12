"use client";

import { useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";

async function getDeviceFingerprint() {
  const raw = [
    navigator.userAgent,
    navigator.language,
    screen.width + 'x' + screen.height,
    Intl.DateTimeFormat().resolvedOptions().timeZone,
    navigator.hardwareConcurrency ?? '',
  ].join('|');

  const encoded = new TextEncoder().encode(raw);
  const hashBuffer = await crypto.subtle.digest('SHA-256', encoded);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 16);
}

function RedirectHandler() {
  const searchParams = useSearchParams();

  useEffect(() => {
    const trackAndRedirect = async () => {
      const src = searchParams.get("src") || "unknown";
      const vid = searchParams.get("vid") || "unknown";
      let dest = searchParams.get("dest") || "https://yourlandingpage.com";

      try {
        const fingerprint = await getDeviceFingerprint();

        const res = await fetch("/api/track-click", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ src, vid, fingerprint, dest }),
        });
        
        const data = await res.json();
        if (data.destination) {
          dest = data.destination;
        }

        // Redirect to the final URL
        window.location.replace(dest);
      } catch (err) {
        console.error("Tracking failed", err);
        window.location.replace(dest); // fallback redirect
      }
    };

    trackAndRedirect();
  }, [searchParams]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
      <div className="flex flex-col items-center gap-4">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm font-medium animate-pulse">Redirecting to destination...</p>
      </div>
    </div>
  );
}

export default function GoPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <RedirectHandler />
    </Suspense>
  );
}
