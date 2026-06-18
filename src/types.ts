export interface Character {
  id: string;
  name: string;
  role: string;
  tagline: string;
  description: string;
  abilityName: string;
  abilityKey: string;
  abilityCooldown: number; // in milliseconds
  abilityDescription: string;
  stats: {
    speed: number;    // 1-10
    shield: number;   // 1-10
    tackle: number;   // 1-10
    tactics: number;  // 1-10
  };
  visualColor: string; // Tailwind color class or hex
  accentColor: string; // Hex for canvas drawing
  auraColor: string;   // Alpha-hex for canvas drawing
  bgGradient: string;  // CSS Gradient details
  avatarSymbols: string; // Emoji or glyph
}

export interface MapOption {
  id: string;
  name: string;
  region: string;
  description: string;
  themeColor: string;
  bgGradient: string;
  gridColor: string;
  dhabaName: string;
  sectorName: string;
  threatLevel: "Low" | "Medium" | "High" | "Extremely Dangerous";
  iconName: string;
}

export interface GameCommentary {
  id: string;
  speaker: string;
  text: string;
  timestamp: string;
  type: "combat" | "system" | "milestone" | "funny" | "alert";
  isAIGenerated?: boolean;
}

export interface Vector2D {
  x: number;
  y: number;
}

export interface PlayerEntity {
  x: number;
  y: number;
  radius: number;
  speed: number;
  health: number;
  maxHealth: number;
  abilityCooldownLeft: number; // in ms
  abilityActiveLeft: number;   // in ms (active duration)
  isSprinting: boolean;
  isShieldActive: boolean;
  angle: number;
  score: number;
}

export interface EnemyEntity {
  id: string;
  type: "rickshaw" | "drone" | "droid";
  x: number;
  y: number;
  radius: number;
  speed: number;
  health: number;
  maxHealth: number;
  angle: number;
  chargeTimer?: number;
  shootCooldown?: number;
  color: string;
  scoreValue: number;
}

export interface LaserBullet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  damage: number;
  color: string;
  fromPlayer: boolean;
}

export interface DhabaEntity {
  x: number;
  y: number;
  width: number;
  height: number;
  name: string;
  hasActiveChai: boolean; // can restore health
  rechargeTimer: number; // ms
}

export interface PowerCore {
  x: number;
  y: number;
  radius: number;
  health: number;
  maxHealth: number;
  chargePercentage: number; // Defense win condition (0-100)
}

export interface CyberSamosaCollectible {
  id: string;
  x: number;
  y: number;
  radius: number;
  value: number;
  glowTime: number;
}
