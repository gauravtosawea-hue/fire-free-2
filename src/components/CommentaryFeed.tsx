import React, { useEffect, useRef, useState } from "react";
import { GameCommentary } from "../types";
import { Volume2, VolumeX, Terminal, Cpu, Sparkles } from "lucide-react";

interface CommentaryFeedProps {
  logs: GameCommentary[];
  enableVoice: boolean;
  onToggleVoice: () => void;
}

export default function CommentaryFeed({ logs, enableVoice, onToggleVoice }: CommentaryFeedProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPlayingVoice, setIsPlayingVoice] = useState<boolean>(false);
  const playedIdsRef = useRef<Set<string>>(new Set());

  // Auto Scroll to bottom whenever a new log arrives
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [logs]);

  // Voice synthesis logic for Hinglish AI Commentary
  useEffect(() => {
    if (!enableVoice || logs.length === 0) return;
    
    const latestLog = logs[logs.length - 1];
    if (playedIdsRef.current.has(latestLog.id)) return;
    playedIdsRef.current.add(latestLog.id);

    // Speak the reaction
    if ("speechSynthesis" in window) {
      // Cancel previous utterances to avoid speech stacking lag
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(latestLog.text);
      
      // Try to find a good Indian/Hinglish accent
      const voices = window.speechSynthesis.getVoices();
      const hindiIndianVoice = voices.find(v => v.lang.includes("hi-IN") || v.lang.includes("hi_IN"));
      const englishIndianVoice = voices.find(v => v.lang.includes("en-IN") || v.lang.includes("en_IN"));
      
      if (hindiIndianVoice) {
        utterance.voice = hindiIndianVoice;
        utterance.pitch = 1.05;
        utterance.rate = 1.05;
      } else if (englishIndianVoice) {
        utterance.voice = englishIndianVoice;
        utterance.pitch = 1.0;
        utterance.rate = 1.0;
      } else {
        utterance.pitch = 1.05;
        utterance.rate = 1.0;
      }

      utterance.onstart = () => setIsPlayingVoice(true);
      utterance.onend = () => setIsPlayingVoice(false);
      utterance.onerror = () => setIsPlayingVoice(false);

      window.speechSynthesis.speak(utterance);
    }
  }, [logs, enableVoice]);

  return (
    <div id="commentary-console" className="bg-slate-950 border border-slate-800/80 rounded-2xl p-4 flex flex-col h-full shadow-2xl relative overflow-hidden">
      {/* Visual background scanning layer */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,_var(--tw-gradient-stops))] from-indigo-950/20 via-slate-950 to-slate-950 pointer-events-none" />
      <div className="absolute top-0 left-0 w-full h-[1px] bg-slate-800" />
      
      {/* Console Header */}
      <div className="flex items-center justify-between border-b border-slate-900 pb-3 mb-3 relative z-10">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-orange-500 animate-ping" />
          <span className="font-mono text-xs font-bold text-white tracking-widest uppercase flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-orange-500" /> SUTRADHAR COMM-BOX
          </span>
        </div>

        {/* VOICE ENABLE TOGGLE CONTROL */}
        <button
          onClick={onToggleVoice}
          className={`flex items-center gap-1.5 px-3 py-1 cursor-pointer rounded-full text-[10px] font-mono tracking-widest uppercase transition-all duration-300 border ${
            enableVoice
              ? "bg-orange-500/10 border-orange-500/40 text-orange-400 font-bold"
              : "bg-slate-900 border-slate-800 text-slate-500"
          }`}
        >
          {enableVoice ? (
            <>
              <Volume2 className={`w-3.5 h-3.5 ${isPlayingVoice ? "animate-bounce" : ""}`} /> SPKR ON
            </>
          ) : (
            <>
              <VolumeX className="w-3.5 h-3.5" /> SPKR OFF
            </>
          )}
        </button>
      </div>

      {/* Visual Soundwave / Voice Indicator when Sutradhar is speaking */}
      {enableVoice && isPlayingVoice && (
        <div className="h-6 flex items-center justify-center gap-0.5 border border-orange-500/20 bg-orange-950/10 rounded-lg py-1 mb-2">
          <span className="text-[9px] font-mono font-bold text-orange-400 tracking-wider mr-2 uppercase">Sutradhar Speaking:</span>
          <span className="w-0.5 h-4 bg-orange-500 rounded-full animate-pulse-cyan" style={{ animationDelay: "0.1s" }} />
          <span className="w-0.5 h-2 bg-orange-500 rounded-full animate-pulse-cyan" style={{ animationDelay: "0.3s" }} />
          <span className="w-0.5 h-5 bg-orange-500 rounded-full animate-pulse-cyan" style={{ animationDelay: "0.5s" }} />
          <span className="w-0.5 h-3 bg-orange-500 rounded-full animate-pulse-cyan" style={{ animationDelay: "0.2s" }} />
          <span className="w-0.5 h-4 bg-orange-500 rounded-full animate-pulse-cyan" style={{ animationDelay: "0.4s" }} />
        </div>
      )}

      {/* Live Commentary Feed Stream */}
      <div 
        ref={containerRef}
        className="flex-1 overflow-y-auto space-y-3.5 pr-1 relative z-10 h-[220px] max-h-[300px]"
        style={{ scrollBehavior: "smooth" }}
      >
        {logs.map((log) => {
          const isCombat = log.type === "combat";
          const isMilestone = log.type === "milestone";
          const isSystem = log.type === "system";
          const isAIGenerated = log.isAIGenerated;

          return (
            <div 
              key={log.id} 
              className={`p-3 rounded-xl border transition-all duration-300 animate-slide-in ${
                isMilestone 
                  ? "bg-indigo-950/40 border-indigo-500/30 text-indigo-200" 
                  : isCombat 
                  ? "bg-red-950/30 border-red-900/40 text-red-100" 
                  : isSystem 
                  ? "bg-slate-900/60 border-slate-800 text-slate-400"
                  : "bg-slate-900/40 border-slate-850 text-slate-300"
              }`}
            >
              <div className="flex items-center justify-between mb-1 text-[10px] font-mono">
                <span className={`font-bold flex items-center gap-1 uppercase ${
                  isMilestone ? "text-indigo-400" : isCombat ? "text-orange-400" : "text-slate-500"
                }`}>
                  {isMilestone && <Sparkles className="w-3 h-3 text-yellow-400" />}
                  {log.speaker}
                </span>
                
                <div className="flex items-center gap-1.5 text-slate-500">
                  {isAIGenerated && (
                    <span className="bg-orange-500/10 text-orange-400 px-1 py-0.2 rounded text-[8px] border border-orange-500/20 uppercase tracking-widest">
                      AI Live
                    </span>
                  )}
                  <span>{log.timestamp}</span>
                </div>
              </div>
              <p className="text-xs font-sans font-medium leading-relaxed tracking-wide select-text">
                {log.text}
              </p>
            </div>
          );
        })}
        {logs.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-slate-600 gap-1.5 p-6">
            <Terminal className="w-6 h-6 text-slate-700" />
            <p className="text-xs font-mono select-none">No active communication logs.</p>
          </div>
        )}
      </div>
    </div>
  );
}
