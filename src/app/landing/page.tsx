"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

function LandingContent() {
  const searchParams = useSearchParams();
  const utmContent = searchParams.get("utm_content");
  const utmSource = searchParams.get("utm_source");

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 text-center">
      <div className="space-y-6 max-w-lg bg-card border border-border p-12 rounded-3xl shadow-2xl">
        <h1 className="text-4xl font-black text-foreground">Welcome to the Landing Page</h1>
        <p className="text-muted-foreground text-lg">
          This is your destination page. Tracking is working correctly.
        </p>
        
        {(utmContent || utmSource) && (
          <div className="bg-muted/50 p-6 rounded-2xl border border-border text-left space-y-2">
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Received Parameters:</p>
            {utmContent && <p className="text-sm font-mono text-primary">utm_content: {utmContent}</p>}
            {utmSource && <p className="text-sm font-mono text-primary">utm_source: {utmSource}</p>}
          </div>
        )}
        
        <div className="pt-4">
          <a 
            href="/"
            className="text-primary hover:underline font-bold"
          >
            Go back to Dashboard
          </a>
        </div>
      </div>
    </div>
  );
}

export default function LandingPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <LandingContent />
    </Suspense>
  );
}
