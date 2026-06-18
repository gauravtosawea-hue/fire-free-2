import { Character, MapOption } from "./types";

export const CHARACTERS: Character[] = [
  {
    id: "karan",
    name: "Karan",
    role: "The Kabaddi Champ",
    tagline: "Kabaddi-kabaddi-kabaddi! Cyber-thrusters locked and loaded!",
    description: "A legendary, cybernetically enhanced kabbadi champion hailing from the floating chawl sectors of Mumbai. Karan is built for direct, high-speed physical kinetic impacts.",
    abilityName: "Dhasu Tackle",
    abilityKey: "SPACE",
    abilityCooldown: 4000, // 4 seconds
    abilityDescription: "Sprint forward at ultra-high speed for 1.2s. While rushing, you are completely invulnerable, trail orange energy sparks, and automatically tackle (smash) any cyber-rickshaws or droids in your way for triple damage!",
    stats: {
      speed: 9,
      shield: 4,
      tackle: 10,
      tactics: 5,
    },
    visualColor: "text-orange-500 bg-orange-950/40 border-orange-500/60 hover:border-orange-400",
    accentColor: "#f97316", // orange-500
    auraColor: "rgba(249, 115, 22, 0.45)",
    bgGradient: "from-orange-600/20 to-amber-950/40",
    avatarSymbols: "🏃‍♂️🔥"
  },
  {
    id: "mira",
    name: "Mira",
    role: "The Tech-Sadhu",
    tagline: "Energy is block-less. Let the Holographic Aura shield Neo-Bharat.",
    description: "A brilliant software-engineered monk from Jaipur's pink-sand electronic ashrams, Mira channels cyber-spiritual frequencies to manipulate solid holographic defensive grids.",
    abilityName: "Durga Hologrid",
    abilityKey: "SPACE",
    abilityCooldown: 6000, // 6 seconds
    abilityDescription: "Spawns a massive circular cyan neon forcefield for 2.5s. This grid completely blocks and deflects rogue drone laser bullets, shield-shoves colliding cyber-rickshaws, and restores shield stability.",
    stats: {
      speed: 5,
      shield: 10,
      tackle: 3,
      tactics: 9,
    },
    visualColor: "text-cyan-400 bg-cyan-950/40 border-cyan-500/60 hover:border-cyan-400",
    accentColor: "#06b6d4", // cyan-500
    auraColor: "rgba(6, 182, 212, 0.45)",
    bgGradient: "from-cyan-600/20 to-blue-950/40",
    avatarSymbols: "🧘‍♀️✨"
  },
  {
    id: "dev",
    name: "Dev",
    role: "The Cyber-Chaiwala",
    tagline: "Garam chai, thanda cyber-armor! Chai break is holy!",
    description: "The neighborhood's favorite chai developer. Dev serves plasma-brewed chai from his high-pressure back-mounted kettles. His steam blasts can disable the toughest rogue drones.",
    abilityName: "Steam Chai-Blast",
    abilityKey: "SPACE",
    abilityCooldown: 5000,
    abilityDescription: "Releases a high-pressure scalding steam ring that pushes all nearby cyber-rickshaws away, deals damage to flying drones, and leaves a healing trail on the ground for 1.5s.",
    stats: {
      speed: 6,
      shield: 7,
      tackle: 6,
      tactics: 8,
    },
    visualColor: "text-emerald-400 bg-emerald-950/40 border-emerald-500/60 hover:border-emerald-400",
    accentColor: "#10b981", // emerald-500
    auraColor: "rgba(16, 185, 129, 0.45)",
    bgGradient: "from-emerald-600/20 to-teal-950/40",
    avatarSymbols: "☕💨"
  },
  {
    id: "zoya",
    name: "Zoya",
    role: "The Neon Sitarist",
    tagline: "Listen to the beat of 2050! Re-tuning rogue circuits now.",
    description: "An underground bass-sitar player which remixes classic Indian ragas with heavy cyberpunk synth lines. Her acoustic-plasma vibrations disrupt hostile defense systems.",
    abilityName: "Raga Shockwave",
    abilityKey: "SPACE",
    abilityCooldown: 4500,
    abilityDescription: "Fires 3 concentric shockwaves of neon magenta energy. Enemies hit are stunned for 1.8s and take massive damage as their operating systems reboot in chaos.",
    stats: {
      speed: 7,
      shield: 5,
      tackle: 5,
      tactics: 10,
    },
    visualColor: "text-fuchsia-400 bg-fuchsia-950/40 border-fuchsia-500/60 hover:border-fuchsia-400",
    accentColor: "#d946ef", // fuchsia-500
    auraColor: "rgba(217, 70, 239, 0.45)",
    bgGradient: "from-fuchsia-600/20 to-purple-950/40",
    avatarSymbols: "🎸🌟"
  }
];

export const MAPS: MapOption[] = [
  {
    id: "Neo-Mumbai",
    name: "Neo-Mumbai",
    region: "Coastal Slums & Floating Docks",
    description: "A neon-soaked oceanic megacity where high-rise chawls float on magnetic pontoons. Maglev local trains speed above floating markets, while fluorescent yellow ferryboats and cyber-rickshaws navigate deep marine lanes.",
    themeColor: "text-blue-400 border-blue-500/40",
    bgGradient: "from-slate-900 via-blue-950/30 to-slate-950",
    gridColor: "rgba(59, 130, 246, 0.12)",
    dhabaName: "Sagar Cyber Dhaba",
    sectorName: "Fisher-Grid Seven",
    threatLevel: "High",
    iconName: "Compass"
  },
  {
    id: "Neo-Jaipur",
    name: "Neo-Jaipur Fort",
    region: "Quartz Sands & Chrome Bastions",
    description: "The ancient Amber and Hawa Mahal castle structures fully upgraded with smart plasma glass, drone dhabas, and glowing sandstone steps. Rogue sand-hover-rickshaws swarm the fortified gates trying to steal power crystals.",
    themeColor: "text-pink-400 border-pink-500/40",
    bgGradient: "from-slate-900 via-pink-950/30 to-slate-950",
    gridColor: "rgba(236, 72, 153, 0.12)",
    dhabaName: "Padharo Mhare Cyber Cafe",
    sectorName: "Chandra-Plasma Mahal",
    threatLevel: "Medium",
    iconName: "Shield"
  },
  {
    id: "Neo-Delhi",
    name: "Neo-Delhi Domes",
    region: "Chandni Chowk Laser Bazaar",
    description: "Protected from electronic toxic dust by colossal glowing weather domes, the dense bazaar alleyways of Dilli-2050 are packed with cybernetic street sellers, flashing laser-mesh flags, and high-tech security guards.",
    themeColor: "text-amber-500 border-amber-600/40",
    bgGradient: "from-slate-900 via-amber-950/30 to-slate-950",
    gridColor: "rgba(245, 158, 11, 0.12)",
    dhabaName: "Dilli-6 Plasma Tikki",
    sectorName: "Security Node Gate-1",
    threatLevel: "Extremely Dangerous",
    iconName: "Zap"
  }
];

export const MISSION_MODES = [
  {
    id: "survival",
    name: "Dhaba Defense",
    tagline: "Protect Sagar Cyber Dhaba!",
    description: "Wave-defense. Keep the local glowing Neon Dhaba fully intact from rogue cyber-autorickshaws and security droids while recharging the power battery!"
  },
  {
    id: "core-protect",
    name: "Fortress Crystal Defense",
    tagline: "Defend Neo-Jaipur's smart crystalline core!",
    description: "Stand guard at the center of the palace as sand-glider drones try to compromise the pink ancient-plasma server."
  }
];
