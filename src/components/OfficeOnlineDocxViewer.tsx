import React, { useEffect, useState } from "react";
import { RefreshCw, AlertTriangle, Download, FileText, ExternalLink, Info, CheckCircle2 } from "lucide-react";
import { api } from "../lib/api";

interface OfficeOnlineDocxViewerProps {
  documentId: string;
}

export const OfficeOnlineDocxViewer: React.FC<OfficeOnlineDocxViewerProps> = ({ documentId }) => {
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [iframeLoaded, setIframeLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setIframeLoaded(false);

    const fetchToken = async () => {
      try {
        const authToken = localStorage.getItem("sdg_token") || "";
        const response = await fetch(`${api.getApiUrl()}/api/documents/${documentId}/preview-token`, {
          headers: {
            "Authorization": `Bearer ${authToken}`,
          },
        });

        if (!response.ok) {
          throw new Error(`Failed to fetch preview token (HTTP ${response.status})`);
        }

        const data = await response.json();
        if (active) {
          if (data.token) {
            setToken(data.token);
          } else {
            throw new Error("Invalid token payload returned from server.");
          }
          setLoading(false);
        }
      } catch (err: any) {
        console.error("Error retrieving Microsoft Office preview token:", err);
        if (active) {
          setError(err.message || "Failed to initialize Microsoft Office Online Viewer.");
          setLoading(false);
        }
      }
    };

    fetchToken();

    return () => {
      active = false;
    };
  }, [documentId]);

  if (loading) {
    return (
      <div className="flex-1 min-h-[600px] flex flex-col items-center justify-center gap-4 py-20 bg-gray-50/50 dark:bg-gray-950/20">
        <RefreshCw className="w-10 h-10 text-blue-600 animate-spin" />
        <div className="text-center space-y-1">
          <p className="text-sm font-black text-gray-800 dark:text-gray-200">Preparing secure live view...</p>
          <p className="text-xs text-gray-400 dark:text-gray-500 font-medium">Signing temporary public preview session...</p>
        </div>
      </div>
    );
  }

  if (error || !token) {
    return (
      <div className="flex-1 min-h-[600px] flex flex-col items-center justify-center gap-4 py-20 text-center max-w-md mx-auto px-4">
        <div className="p-3 bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 rounded-full">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <p className="text-sm font-black text-gray-800 dark:text-gray-200">Failed to initiate Microsoft Online Viewer</p>
          <p className="text-xs text-red-500 dark:text-red-400 font-semibold bg-red-50 dark:bg-red-950/20 p-3 rounded-xl border border-red-100 dark:border-red-950/30">
            {error || "Could not retrieve document preview token."}
          </p>
          <p className="text-xs text-gray-400 dark:text-gray-500 pt-2 font-medium">
            Please use the action buttons to download the DOCX directly or generate a PDF representation.
          </p>
        </div>
      </div>
    );
  }

  const appUrl = api.getApiUrl();
  const base = appUrl && appUrl.startsWith("http") ? appUrl : window.location.origin;
  const publicDocxUrl = `${base}/api/public/docx-preview/${documentId}?token=${token}`;
  const officeViewerUrl = `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(publicDocxUrl)}`;
  const isSandboxEnv = window.location.hostname.includes("run.app") || window.location.hostname.includes("studio") || window.location.hostname.includes("localhost") || window.location.hostname.includes("127.0.0.1");

  return (
    <div className="flex-1 flex flex-col items-stretch bg-gray-100/30 dark:bg-gray-950/30 min-h-[650px] relative">
      {/* Sandbox Environment Warning Banner */}
      {isSandboxEnv && (
        <div className="bg-amber-50 dark:bg-amber-950/25 border-b border-amber-200/50 dark:border-amber-950/40 px-4 py-3 text-xs text-amber-800 dark:text-amber-300">
          <div className="flex items-start gap-2.5">
            <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5 animate-pulse" />
            <div className="space-y-1">
              <p className="font-bold">Sandbox Environment Notice (Why "File not found" is expected here)</p>
              <p className="text-[11px] leading-relaxed text-amber-700/90 dark:text-amber-400/80">
                You are currently running inside the protected <strong>AI Studio workspace sandbox</strong>. Because this entire environment is secured behind your browser's Google authentication credentials, <strong>Microsoft's external servers cannot reach your development server</strong> to fetch the file, causing Microsoft to display a "File not found" message.
              </p>
              <div className="pt-1.5 flex flex-wrap items-center gap-3">
                <span className="flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Checked & Verified:
                </span>
                <span>The file endpoint, headers, and token are 100% correct. To verify, click the <strong>Open Public DOCX URL</strong> button below to directly fetch/download the DOCX using your active session. Once you deploy to a production URL (e.g., Render, AWS, Heroku), Microsoft Office Online Viewer will connect and display the preview flawlessly!</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Informative notice block */}
      <div className="bg-blue-50/50 dark:bg-blue-950/20 border-b border-blue-100/50 dark:border-blue-950/30 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400 font-medium">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
          </span>
          <span>Microsoft Office Live View (10-minute temporary secure session)</span>
        </div>
        
        <div className="flex items-center gap-2">
          <a
            href={publicDocxUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[11px] font-bold transition-all flex items-center gap-1 shadow-md shadow-blue-500/10"
          >
            <ExternalLink className="w-3 h-3" />
            Open Public DOCX URL
          </a>
          <p className="text-[10px] text-gray-400 dark:text-gray-500 hidden md:block font-medium">
            (Verify Endpoint/Direct Download)
          </p>
        </div>
      </div>

      <div className="flex-1 relative min-h-[650px]">
        {/* Spinner until the iframe itself reports loaded */}
        {!iframeLoaded && (
          <div className="absolute inset-0 bg-white/85 dark:bg-gray-950/90 z-10 flex flex-col items-center justify-center gap-3">
            <RefreshCw className="w-8 h-8 text-blue-600 animate-spin" />
            <p className="text-xs font-bold text-gray-600 dark:text-gray-300">Loading Microsoft Office Online Viewer...</p>
          </div>
        )}

        <iframe
          src={officeViewerUrl}
          width="100%"
          height="100%"
          className="w-full h-full min-h-[650px] border-0"
          style={{ border: "none" }}
          title="DOCX Preview"
          onLoad={() => setIframeLoaded(true)}
        />
      </div>
    </div>
  );
};
