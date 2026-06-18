import React, { useState } from "react";
import Dashboard from "./components/Dashboard";
import CyberBattleCanvas from "./components/CyberBattleCanvas";
import CommentaryFeed from "./components/CommentaryFeed";
import { Character, MapOption, GameCommentary } from "./types";
import { Gamepad2, Cpu, Sparkles, Volume2, History } from "lucide-react";

export default function App() {
  const [playing, setPlaying] = useState<boolean>(false);
  const [character, setCharacter] = useState<Character | null>(null);
  const [map, setMap] = useState<MapOption | null>(null);
  const [enableVoice, setEnableVoice] = useState<boolean>(true);
  
  // Sutradhar Comm box running chat comments log state
  const [commentaryList, setCommentaryList] = useState<GameCommentary[]>([
    {
      id: "init",
      speaker: "Sutradhar",
      text: "Namaste dosto! Neo-India 2050 sector telemetry load ho rahi hai. Character select karo aur tabahi machane ke liye ready ho jao!",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      type: "system",
      isAIGenerated: false
    }
  ]);

  // Handler to register game milestones or play-by-plays from canvas
  const handleGameEvent = (text: string, type: "combat" | "system" | "milestone" | "funny" | "alert") => {
    const newLog: GameCommentary = {
      id: Math.random().toString(),
      speaker: "Sutradhar",
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      type,
      isAIGenerated: true
    };
    
    setCommentaryList(prev => [...prev, newLog]);
  };

  // Launch into the active Canvas Sandbox Game
  const handleStartGame = (selectedChar: Character, selectedMap: MapOption, enableAI: boolean) => {
    setCharacter(selectedChar);
    setMap(selectedMap);
    setEnableVoice(enableAI);
    
    // Clear old combat chatter, push start milestone
    setCommentaryList([
      {
        id: "start-telemetry",
        speaker: "Sutradhar",
        text: `Swagat hai! Tumne chuna ${selectedChar.name} (${selectedChar.role}) ko! Mission terrain is ${selectedMap.name}. Dhabas are fully live and rogue autorickshaws are swarming. Let's do this!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        type: "milestone",
        isAIGenerated: false
      }
    ]);

    setPlaying(true);
  };

  const handleExitGame = () => {
    setPlaying(false);
    setCharacter(null);
    setMap(null);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-orange-500 selection:text-white relative">
      
      {/* Background neon ambient grid highlights */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-3xl pointer-events-none select-none" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-rose-500/5 rounded-full blur-3xl pointer-events-none select-none" />

      {/* Main Top Global navbar */}
      <nav id="global-navbar" className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50 py-3.5 px-6">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-orange-500 to-pink-500 flex items-center justify-center text-white font-mono font-bold font-sans shadow-lg shadow-pink-550/10">
              🇮🇳
            </div>
            <div>
              <div className="text-sm font-bold tracking-widest uppercase font-mono text-white flex items-center gap-1">
                Neo-India 2500 <span className="text-[10px] bg-orange-500/10 text-orange-400 border border-orange-500/20 rounded px-1 lowercase font-normal">v3.5</span>
              </div>
              <div className="text-[9px] text-slate-500 font-mono tracking-tight uppercase">Cyberpunk Tactical Battle Lab</div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-slate-900 border border-slate-800 rounded-full text-xs font-mono text-slate-400">
              <Cpu className="w-3.5 h-3.5 text-orange-500" />
              Agent Status: ACTIVE
            </div>

            {playing && (
              <button
                onClick={handleExitGame}
                className="px-3.5 py-1.5 cursor-pointer bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-mono text-orange-400 tracking-wide uppercase rounded-lg transition"
              >
                ← Tactical HQ
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Dynamic Screen router render */}
      <main className="flex-1 w-full flex flex-col relative z-10 py-6">
        {!playing ? (
          /* DASHBOARD VIEW SCREEN */
          <Dashboard onStartGame={handleStartGame} />
        ) : (
          /* ACTIVE PLAYING SCREEN (SPLIT MODE: GAME + LIVE VOICE STREAMFEED) */
          <div className="w-full max-w-6xl mx-auto px-4 md:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fade-in">
            {/* Game Canvas Area (8 Columns) */}
            <div className="lg:col-span-8 space-y-4">
              {character && map && (
                <CyberBattleCanvas
                  selectedCharacter={character}
                  selectedMap={map}
                  enableAI={enableVoice}
                  onGameEvent={handleGameEvent}
                  onExitGame={handleExitGame}
                />
              )}
            </div>

            {/* Live Commentator commbox console stack (4 Columns) */}
            <div className="lg:col-span-4 lg:sticky lg:top-24">
              <div className="space-y-4">
                <CommentaryFeed
                  logs={commentaryList}
                  enableVoice={enableVoice}
                  onToggleVoice={() => setEnableVoice(!enableVoice)}
                />
                
                {/* Micro instructions under console */}
                <div className="p-4 bg-slate-950 border border-slate-900 rounded-2xl space-y-2">
                  <span className="text-[10px] font-mono font-bold tracking-widest text-slate-500 uppercase block">Commentary Controls</span>
                  <p className="text-xs text-slate-400 leading-normal font-sans">
                    Sutradhar speaks Hinglish battle lines using natural neural synthesizers inside your browser. Toggle the speaker button to turn voices on/off.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Futuristic bottom footer info bar */}
      <footer className="border-t border-slate-900/60 bg-slate-950 py-4 px-6 text-center text-xs text-slate-500 font-mono">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2.5">
          <div>
            © 2050 Neo-India Defense Initiative. Registered Under Ministry of Cybernetics.
          </div>
          <div className="flex gap-4 tracking-tighter">
            <span className="hover:text-slate-300 transition">Sector Logs</span>
            <span>•</span>
            <span className="hover:text-slate-300 transition">Dhaba Telemetry</span>
            <span>•</span>
            <span className="hover:text-slate-300 transition">Hologram Sync</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
