import React, { useState, useEffect } from "react";
import { Character, MapOption } from "../types";
import { CHARACTERS, MAPS } from "../data";
import {
  Play,
  Flame,
  Shield,
  Activity,
  Sparkles,
  Zap,
  MapPin,
  Speaker,
  BookOpen,
  Volume2,
  VolumeX,
  Compass,
  Cpu,
  RefreshCw
} from "lucide-react";

interface DashboardProps {
  onStartGame: (character: Character, map: MapOption, enableAI: boolean) => void;
}

export default function Dashboard({ onStartGame }: DashboardProps) {
  const [selectedChar, setSelectedChar] = useState<Character>(CHARACTERS[0]);
  const [selectedMap, setSelectedMap] = useState<MapOption>(MAPS[0]);
  const [enableAI, setEnableAI] = useState<boolean>(true);
  
  const [lore, setLore] = useState<string>("");
  const [loadingLore, setLoadingLore] = useState<boolean>(false);
  const [loreNote, setLoreNote] = useState<string>("");

  // Fetch Lore backstory based on character and map selection
  const fetchBackstory = async (characterName: string, mapName: string) => {
    setLoadingLore(true);
    setLore("");
    setLoreNote("");
    try {
      const response = await fetch("/api/lore", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ character: characterName, map: mapName }),
      });
      const data = await response.json();
      setLore(data.narrative);
      if (data.note) {
        setLoreNote(data.note);
      }
    } catch (error) {
      setLore("Failed to load digital cyber-nexus registry files. Sutradhar suggests trying again!");
    } finally {
      setLoadingLore(false);
    }
  };

  useEffect(() => {
    fetchBackstory(selectedChar.name, selectedMap.id);
  }, [selectedChar, selectedMap]);

  return (
    <div id="selection-dashboard" className="w-full max-w-6xl mx-auto px-4 md:px-6 py-6 md:py-8 space-y-8 animate-fade-in">
      {/* Visual Header / Title Card */}
      <div className="relative text-center p-6 md:p-8 bg-gradient-to-r from-indigo-950/40 via-purple-950/40 to-slate-900 border border-purple-500/30 rounded-2xl overflow-hidden shadow-2xl">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-500 via-pink-500 to-cyan-500" />
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-purple-500/10 blur-3xl rounded-full" />
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-cyan-500/10 blur-3xl rounded-full" />

        <div className="relative z-10 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-red-950/60 border border-red-500/40 text-emerald-400 rounded-full text-xs font-mono font-bold uppercase tracking-widest animate-pulse">
            <Cpu className="w-3.5 h-3.5 animate-spin" /> Live Sector 2050 Online
          </div>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-white uppercase bg-clip-text text-transparent bg-gradient-to-b from-white via-slate-100 to-slate-400">
            NEO-INDIA <span className="text-orange-500 font-mono">2050</span>
          </h1>
          <p className="text-sm md:text-base text-slate-400 font-sans max-w-2xl mx-auto">
            Experience the battlefields of tomorrow. Ride ultra-fast neon autorickshaws, 
            defend glowing dhabas, and protect ancient forts with powerful tech-abilities.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Character Selection (7 Columns) */}
        <div className="lg:col-span-8 space-y-6">
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-2">
              <Sparkles className="w-5 h-5 text-yellow-500" /> Select Your Cyber-Warrior (Khas Abilities)
            </h2>

            {/* Grid of Characters */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {CHARACTERS.map((char) => {
                const isSelected = selectedChar.id === char.id;
                return (
                  <button
                    key={char.id}
                    id={`char-select-${char.id}`}
                    onClick={() => setSelectedChar(char)}
                    className={`relative p-4 rounded-xl border flex flex-col items-center justify-between transition-all duration-300 text-center uppercase group cursor-pointer ${
                      isSelected
                        ? "bg-slate-900 border-orange-500 shadow-lg shadow-orange-500/10 scale-102"
                        : "bg-slate-950/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900/40"
                    }`}
                  >
                    {/* Glowing highlight anchor */}
                    {isSelected && (
                      <span className="absolute -top-1 -right-1 bg-orange-500 text-white rounded-full p-0.5 text-[10px]">
                        <Zap className="w-3 h-3 fill-white" />
                      </span>
                    )}

                    <div className="text-4xl mb-2 filter drop-shadow-[0_0_8px_rgba(255,255,255,0.2)]">
                      {char.avatarSymbols}
                    </div>
                    
                    <div className="space-y-1">
                      <div className={`font-bold font-sans text-sm tracking-wide ${isSelected ? "text-orange-400" : "text-white"}`}>
                        {char.name}
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono tracking-tighter capitalize truncate max-w-[110px]">
                        {char.role}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Character Deep Details */}
          <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-6 relative overflow-hidden space-y-6 shadow-xl">
            <div className="absolute top-0 right-0 w-[300px] h-full opacity-5 pointer-events-none text-right font-bold text-8xl text-indigo-400 font-mono pr-4 select-none">
              {selectedChar.name}
            </div>

            <div className="flex flex-col md:flex-row items-start gap-6 relative z-10">
              {/* Left Column: Bio & Ability */}
              <div className="flex-1 space-y-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="bg-orange-500/10 text-orange-500 border border-orange-500/20 px-2 py-0.5 rounded text-[11px] font-mono tracking-widest uppercase">
                      Class: {selectedChar.role}
                    </span>
                  </div>
                  <h3 className="text-2xl font-bold text-white mt-1">{selectedChar.name}</h3>
                  <p className="text-sm text-yellow-500/90 font-mono italic mt-1 font-medium select-all">
                    "{selectedChar.tagline}"
                  </p>
                  <p className="text-sm text-slate-400 mt-2 font-sans leading-relaxed">
                    {selectedChar.description}
                  </p>
                </div>

                {/* Tactical Ability Info */}
                <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-4 mt-2">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
                    <div className="flex items-center gap-2">
                      <Flame className="w-4 h-4 text-orange-500" />
                      <span className="text-sm font-bold text-slate-200">
                        Ability: {selectedChar.abilityName}
                      </span>
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 uppercase">
                      Trigger: [{selectedChar.abilityKey}]
                    </div>
                  </div>
                  <p className="text-xs text-slate-400 leading-normal">
                    {selectedChar.abilityDescription}
                  </p>
                </div>
              </div>

              {/* Right Column: Dynamic Combat Stats (Circular/Bar) */}
              <div className="w-full md:w-64 space-y-4 bg-slate-900/30 p-4 border border-slate-900 rounded-xl">
                <h4 className="text-xs font-mono font-bold tracking-widest text-slate-500 uppercase">
                  Combat Stats Profile
                </h4>
                
                <div className="space-y-3.5">
                  {[
                    { label: "Sprint Speed", val: selectedChar.stats.speed, color: "bg-red-500" },
                    { label: "Shield Defect", val: selectedChar.stats.shield, color: "bg-cyan-500" },
                    { label: "Tackle / Knockback", val: selectedChar.stats.tackle, color: "bg-orange-500" },
                    { label: "Sutradhar Rating", val: selectedChar.stats.tactics, color: "bg-fuchsia-500" },
                  ].map((stat, i) => (
                    <div key={i} className="space-y-1">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-300 font-sans">{stat.label}</span>
                        <span className="font-mono font-bold text-white">{stat.val}/10</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${stat.color} transition-all duration-500`} 
                          style={{ width: `${stat.val * 10}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Map Selection & AI Lore (4 Columns) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-2">
              <Compass className="w-5 h-5 text-cyan-400" /> Select Map Location
            </h2>

            {/* List of Maps */}
            <div className="space-y-3">
              {MAPS.map((map) => {
                const isSelected = selectedMap.id === map.id;
                return (
                  <button
                    key={map.id}
                    id={`map-select-${map.id}`}
                    onClick={() => setSelectedMap(map)}
                    className={`w-full p-4 rounded-xl border text-left transition-all duration-300 relative overflow-hidden group cursor-pointer ${
                      isSelected
                        ? "bg-slate-900 border-cyan-500 shadow-md shadow-cyan-500/10"
                        : "bg-slate-950/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900/40"
                    }`}
                  >
                    <div>
                      <div className="flex justify-between items-start mb-1">
                        <h4 className={`font-bold uppercase tracking-wide text-sm ${isSelected ? "text-cyan-400" : "text-white"}`}>
                          {map.name}
                        </h4>
                        <span className={`text-[9px] px-2 py-0.5 rounded font-mono uppercase font-bold border ${
                          map.threatLevel === "Low" ? "bg-green-950/40 border-green-800 text-green-400" :
                          map.threatLevel === "Medium" ? "bg-blue-950/40 border-blue-800 text-blue-400" :
                          map.threatLevel === "High" ? "bg-orange-950/40 border-orange-850 text-orange-400" :
                          "bg-red-950/40 border-red-800 text-red-400"
                        }`}>
                          Threat: {map.threatLevel}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono mb-2">
                        {map.region}
                      </div>
                      <p className="text-xs text-slate-400 line-clamp-3 select-none leading-normal">
                        {map.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* AI Lore Backstory Box */}
          <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-slate-400">
                  <BookOpen className="w-4 h-4 text-indigo-400" />
                  Nexus Registry Backstory
                </div>
                {loadingLore && (
                  <RefreshCw className="w-3.5 h-3.5 text-cyan-450 animate-spin" />
                )}
              </div>

              {loadingLore ? (
                <div className="h-28 flex flex-col items-center justify-center gap-2 text-xs font-mono text-slate-500">
                  <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                  Decrypting AI timeline fragments...
                </div>
              ) : (
                <p className="text-xs text-slate-300 leading-normal font-sans italic tracking-wide select-all whitespace-pre-line animate-fade-in">
                  {lore}
                </p>
              )}
            </div>

            {loreNote && !loadingLore && (
              <div className="mt-3 text-[9px] font-mono text-slate-500 text-center uppercase tracking-tight">
                ℹ️ {loreNote}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Play Controls & Settings Area */}
      <div className="bg-slate-950/80 border border-slate-800/80 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-6 shadow-lg">
        {/* Sutradhar AI Toggle */}
        <div className="flex items-center gap-4">
          <div className="p-3 bg-indigo-550/10 border border-indigo-500/20 text-indigo-400 rounded-xl">
            {enableAI ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-200 text-sm">Holographic Commentator: Sutradhar</span>
              <span className="px-1.5 py-0.5 bg-indigo-950/55 border border-indigo-800/50 text-[9px] font-mono text-indigo-400 uppercase rounded font-bold">
                Hinglish AI
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Let the AI speak explosive play-by-plays during tackles, blocks, chai breaks, or hits!
            </p>
          </div>
          <div className="ml-2">
            <button
              onClick={() => setEnableAI(!enableAI)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                enableAI ? "bg-orange-500" : "bg-slate-800"
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  enableAI ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>
        </div>

        {/* Big Start Mission CTA */}
        <button
          id="btn-start-mission"
          onClick={() => onStartGame(selectedChar, selectedMap, enableAI)}
          className="w-full md:w-auto px-10 py-4 cursor-pointer bg-gradient-to-r from-orange-500 via-pink-500 to-indigo-600 text-white font-bold tracking-wider uppercase rounded-xl transition-all duration-300 hover:shadow-[0_0_25px_rgba(236,72,153,0.4)] flex items-center justify-center gap-2 text-sm select-none"
        >
          <Play className="w-4 h-4 fill-white" /> Start Mission Sector 2050
        </button>
      </div>
    </div>
  );
}
