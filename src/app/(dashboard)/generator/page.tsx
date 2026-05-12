"use client";

import { useState, useEffect } from "react";
import { 
  Plus, Copy, ExternalLink, 
  ChevronDown, Check, Link as LinkIcon,
  Video, Globe, MousePointer2, Tag, Save
} from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function UTMTrackerPage() {
  const [landingUrl, setLandingUrl] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [utmSource, setUtmSource] = useState("");
  const [utmId, setUtmId] = useState("");
  const [generatedLink, setGeneratedLink] = useState("");
  const [copied, setCopied] = useState(false);
  const [baseUrl, setBaseUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    setBaseUrl(window.location.origin);
  }, []);

  useEffect(() => {
    if (landingUrl && utmId) {
      const url = new URL(`${baseUrl}/go/${utmId}`);
      if (utmSource) url.searchParams.set("utm_source", utmSource);
      // We don't need to append dest here if we save it to the DB
      setGeneratedLink(url.toString());
    } else {
      setGeneratedLink("");
    }
  }, [landingUrl, utmSource, utmId, baseUrl]);

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveTracker = async () => {
    if (!utmId || !utmSource || !landingUrl) return;
    
    setSaving(true);
    try {
      const { error } = await supabase.from("trackers").upsert({
        utm_id: utmId,
        utm_source: utmSource,
        landing_url: landingUrl,
        video_url: videoUrl || null,
        created_at: new Date().toISOString()
      }, { onConflict: 'utm_id,utm_source' });

      if (error) throw error;
      
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      console.error("Error saving tracker:", err);
      alert("Failed to save tracker. Make sure the table exists.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 animate-in fade-in duration-700">
      
      {/* Header */}
      <div className="flex flex-col gap-2 border-b border-[var(--border)] pb-8">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-[32px] font-bold text-[var(--on-surface)] tracking-tight">UTM Link Generator</h1>
            <p className="text-[14px] text-[var(--on-surface-variant)] opacity-60">Create manually workable tracking links for your marketing campaigns.</p>
          </div>
          {generatedLink && (
            <button 
              onClick={handleSaveTracker}
              disabled={saving}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-[13px] font-medium transition-all ${saveSuccess ? "bg-green-500/10 text-green-500 border border-green-500/20" : "bg-[var(--primary)] text-white hover:opacity-90"} disabled:opacity-50`}
            >
              {saving ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : saveSuccess ? (
                <Check size={16} />
              ) : (
                <Save size={16} />
              )}
              {saveSuccess ? "Saved to DB" : "Save Tracker"}
            </button>
          )}
        </div>
      </div>

      {/* Manual Input Form */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
        
        {/* Landing Page Link */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-[var(--on-surface-variant)] opacity-50">
            <Globe size={14} />
            <label className="text-[10px] font-bold uppercase tracking-widest">Landing Page Link</label>
          </div>
          <input 
            value={landingUrl}
            onChange={(e) => setLandingUrl(e.target.value)}
            className="w-full bg-transparent border-b border-[var(--border)] py-2 text-[15px] text-[var(--on-surface)] focus:border-[var(--primary)] outline-none transition-all placeholder:text-[var(--on-surface-variant)]/20" 
            placeholder="https://example.com/checkout" 
          />
        </div>

        {/* Video Link */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-[var(--on-surface-variant)] opacity-50">
            <Video size={14} />
            <label className="text-[10px] font-bold uppercase tracking-widest">Video Link (Source Content)</label>
          </div>
          <input 
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            className="w-full bg-transparent border-b border-[var(--border)] py-2 text-[15px] text-[var(--on-surface)] focus:border-[var(--primary)] outline-none transition-all placeholder:text-[var(--on-surface-variant)]/20" 
            placeholder="https://youtube.com/watch?v=..." 
          />
        </div>

        {/* UTM Source */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-[var(--on-surface-variant)] opacity-50">
            <MousePointer2 size={14} />
            <label className="text-[10px] font-bold uppercase tracking-widest">UTM Source</label>
          </div>
          <input 
            value={utmSource}
            onChange={(e) => setUtmSource(e.target.value)}
            className="w-full bg-transparent border-b border-[var(--border)] py-2 text-[15px] text-[var(--on-surface)] focus:border-[var(--primary)] outline-none transition-all placeholder:text-[var(--on-surface-variant)]/20" 
            placeholder="e.g. youtube_description, twitter_bio" 
          />
        </div>

        {/* UTM ID */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-[var(--on-surface-variant)] opacity-50">
            <Tag size={14} />
            <label className="text-[10px] font-bold uppercase tracking-widest">UTM ID (Slug)</label>
          </div>
          <input 
            value={utmId}
            onChange={(e) => setUtmId(e.target.value)}
            className="w-full bg-transparent border-b border-[var(--border)] py-2 text-[15px] text-[var(--on-surface)] focus:border-[var(--primary)] outline-none transition-all placeholder:text-[var(--on-surface-variant)]/20 font-mono" 
            placeholder="e.g. saas-tutorial-v1" 
          />
        </div>

      </div>

      {/* Result Card */}
      <div className={`mt-12 p-8 rounded-2xl border transition-all duration-500 ${generatedLink ? "bg-[var(--surface-container-low)] border-[var(--primary)]/30 shadow-lg translate-y-0" : "bg-[var(--surface)] border-[var(--border)] opacity-40 translate-y-4 pointer-events-none"}`}>
        <div className="flex flex-col gap-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[var(--primary)] animate-pulse" />
              <span className="text-[11px] font-bold uppercase tracking-widest text-[var(--primary)]">Generated Tracking Link</span>
            </div>
            {generatedLink && (
              <div className="flex items-center gap-4">
                <button 
                  onClick={handleCopy}
                  className="flex items-center gap-2 text-[12px] font-medium text-[var(--primary)] hover:opacity-70 transition-opacity"
                >
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  {copied ? "Copied!" : "Copy Link"}
                </button>
              </div>
            )}
          </div>
          
          <div className="bg-[var(--surface)] border border-[var(--border)] p-5 rounded-xl flex items-center gap-4 group">
            <LinkIcon size={18} className="text-[var(--on-surface-variant)] opacity-30" />
            <code className="flex-1 text-[15px] text-[var(--on-surface)] font-mono break-all selection:bg-[var(--primary)] selection:text-white">
              {generatedLink || "Fill out the fields above to generate a link..."}
            </code>
            {generatedLink && (
              <a 
                href={generatedLink} 
                target="_blank" 
                rel="noopener noreferrer"
                className="p-2 hover:bg-[var(--surface-container-high)] rounded-lg text-[var(--on-surface-variant)] opacity-0 group-hover:opacity-100 transition-all"
              >
                <ExternalLink size={18} />
              </a>
            )}
          </div>

          <div className="flex gap-8 pt-2">
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-[var(--on-surface-variant)] opacity-40 block">Slug</span>
              <span className="text-[13px] font-mono text-[var(--on-surface)]">{utmId || "—"}</span>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-[var(--on-surface-variant)] opacity-40 block">Source</span>
              <span className="text-[13px] text-[var(--on-surface)]">{utmSource || "—"}</span>
            </div>
            <div className="space-y-1 max-w-[200px]">
              <span className="text-[10px] uppercase font-bold text-[var(--on-surface-variant)] opacity-40 block">Target Destination</span>
              <span className="text-[13px] text-[var(--on-surface)] truncate block">{landingUrl || "—"}</span>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
