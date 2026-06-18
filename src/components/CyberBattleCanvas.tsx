import React, { useRef, useEffect, useState } from "react";
import { Character, MapOption, GameCommentary, PlayerEntity, EnemyEntity, LaserBullet, DhabaEntity, CyberSamosaCollectible } from "../types";
import { Play, RotateCcw, AlertTriangle, Shield, Flame, Award, HelpCircle, Activity } from "lucide-react";

interface CyberBattleCanvasProps {
  selectedCharacter: Character;
  selectedMap: MapOption;
  enableAI: boolean;
  onGameEvent: (text: string, type: "combat" | "system" | "milestone" | "funny" | "alert") => void;
  onExitGame: () => void;
}

export default function CyberBattleCanvas({
  selectedCharacter,
  selectedMap,
  enableAI,
  onGameEvent,
  onExitGame,
}: CyberBattleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Game loop controls
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [wave, setWave] = useState<number>(1);
  const [score, setScore] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(60); // 60 seconds survival timer
  const [gameResult, setGameResult] = useState<"win" | "lose" | null>(null);
  const [showTutorial, setShowTutorial] = useState<boolean>(true);

  // React state mirrors for live stats (rendered in HUD overlays)
  const [hudHealth, setHudHealth] = useState<number>(100);
  const [hudCooldown, setHudCooldown] = useState<number>(0);
  const [hudAbilityActive, setHudAbilityActive] = useState<number>(0);

  // References holding mutable physics variables (to bypass React re-render lag inside gameloop)
  const keysRef = useRef<Record<string, boolean>>({});
  const playerRef = useRef<PlayerEntity>({
    x: 400,
    y: 250,
    radius: 20,
    speed: 4,
    health: 100,
    maxHealth: 100,
    abilityCooldownLeft: 0,
    abilityActiveLeft: 0,
    isSprinting: false,
    isShieldActive: false,
    angle: 0,
    score: 0,
  });

  const enemiesRef = useRef<EnemyEntity[]>([]);
  const bulletsRef = useRef<LaserBullet[]>([]);
  const collectiblesRef = useRef<CyberSamosaCollectible[]>([]);
  
  // Interactive Neon Dhaba
  const dhabaRef = useRef<DhabaEntity>({
    x: 340,
    y: 50,
    width: 120,
    height: 70,
    name: selectedMap.dhabaName,
    hasActiveChai: true,
    rechargeTimer: 0,
  });

  // Track comments triggered to avoid overwhelming server or local synthesis
  const lastCommentTimeRef = useRef<number>(0);

  // Handle commentary calls with online generative AI or instant smart local fallbacks
  const triggerCommentary = async (eventDescription: string, logType: "combat" | "system" | "milestone" | "funny" | "alert") => {
    const now = Date.now();
    // Throttle commentary requests to once every 2.5 seconds to maintain readability
    if (now - lastCommentTimeRef.current < 2500) return;
    lastCommentTimeRef.current = now;

    // Send visual trigger to the parent logger component immediately
    if (!enableAI) {
      onGameEvent(`[SYSTEM ALERT] ${eventDescription}`, logType);
      return;
    }

    try {
      const response = await fetch("/api/commentary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          character: selectedCharacter.name,
          event: eventDescription,
          map: selectedMap.id,
        }),
      });
      const data = await response.json();
      onGameEvent(data.commentary, logType);
    } catch (e) {
      // Offline fallback text based on key topics
      let fallbackText = "Dhamakedar khel chal raha hai battle-zone me!";
      if (eventDescription.includes("tackle")) {
        fallbackText = `Arre baap re! ${selectedCharacter.name} ne dhasu tackle mara dushman ko! Samosa bun level impact!`;
      } else if (eventDescription.includes("shield")) {
        fallbackText = `Mira ki digital shield active! Bullet rasta bhatak gayi, security extreme!`;
      } else if (eventDescription.includes("dhaba") || eventDescription.includes("chai")) {
        fallbackText = `Neon Dhaba break! Kulhad chai piyo, armor charge karo. Wah bhai wah!`;
      } else if (eventDescription.includes("low health") || eventDescription.includes("damaged")) {
        fallbackText = `Auch! Cyber-ruckshaw ne kanta phek ke hath mara! Health low hai, chai piyo jaldi!`;
      }
      onGameEvent(fallbackText, logType);
    }
  };

  // Keyboard input listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      // Prevent browser scroll on space/arrows
      if ([" ", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(e.key)) {
        e.preventDefault();
      }
      keysRef.current[e.key] = true;
      keysRef.current[k] = true;
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      keysRef.current[e.key] = false;
      keysRef.current[k] = false;
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    // Initial setup commentator
    setTimeout(() => {
      triggerCommentary("Match started! Defender has entered the cyberpunk zone.", "system");
    }, 1000);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [selectedMap, selectedCharacter]);

  // Restart / Setup Game State
  const restartGameInSector = () => {
    playerRef.current = {
      x: 400,
      y: 250,
      radius: 18,
      speed: selectedCharacter.id === "karan" ? 4.5 : 3.8,
      health: 100,
      maxHealth: 100,
      abilityCooldownLeft: 0,
      abilityActiveLeft: 0,
      isSprinting: false,
      isShieldActive: false,
      angle: 0,
      score: 0,
    };
    
    enemiesRef.current = [];
    bulletsRef.current = [];
    collectiblesRef.current = [];
    
    // Position Dhaba nicely based on layout
    dhabaRef.current = {
      x: 340,
      y: 40,
      width: 120,
      height: 70,
      name: selectedMap.dhabaName,
      hasActiveChai: true,
      rechargeTimer: 0,
    };

    setWave(1);
    setScore(0);
    setTimeLeft(60);
    setGameResult(null);
    setIsPlaying(true);
    
    setHudHealth(100);
    setHudCooldown(0);
    setHudAbilityActive(0);

    triggerCommentary("Sector security systems reset. Ready for wave defense!", "system");
  };

  // Spawns collectibles (Samosas!)
  const spawnCyberSamosa = (x: number, y: number) => {
    collectiblesRef.current.push({
      id: Math.random().toString(),
      x,
      y,
      radius: 10,
      value: 15,
      glowTime: 0,
    });
  };

  // Game physics, collisions, and draw loops
  useEffect(() => {
    if (!isPlaying || gameResult) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let lastTime = performance.now();
    let enemySpawnTimer = 0;
    
    // Wave survival countdown interval
    const timerInterval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setGameResult("win");
          triggerCommentary("All sectors secured! Victory level and high-tech peace is restored!", "milestone");
          clearInterval(timerInterval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    const mainGameLoop = (now: number) => {
      const dt = now - lastTime;
      lastTime = now;

      // 1. UPDATE STATE PHYSICS
      updatePhysics(dt);

      // 2. RENDERING CANVAS SCENE
      renderScene(ctx, canvas);

      // Recursive tick
      animId = requestAnimationFrame(mainGameLoop);
    };

    // Spawn enemies periodically
    const spawnEnemyType = () => {
      const side = Math.floor(Math.random() * 4);
      let x = 0;
      let y = 0;
      const margin = 30;

      if (side === 0) { // Top
        x = Math.random() * canvas.width;
        y = -margin;
      } else if (side === 1) { // Right
        x = canvas.width + margin;
        y = Math.random() * canvas.height;
      } else if (side === 2) { // Bottom
        x = Math.random() * canvas.width;
        y = canvas.height + margin;
      } else { // Left
        x = -margin;
        y = Math.random() * canvas.height;
      }

      const types: ("rickshaw" | "drone" | "droid")[] = ["rickshaw", "drone"];
      // Droids spawn in later/higher difficulty timeframes
      if (timeLeft < 40) types.push("droid");
      const chosenType = types[Math.floor(Math.random() * types.length)];

      let speed = 1.2;
      let health = 30;
      let radius = 16;
      let color = "#e11d48"; // Rose-600

      if (chosenType === "rickshaw") {
        speed = 2.4; // fast rickshaw charges player
        health = 40;
        radius = 20;
        color = "#eab308"; // classic auto yellow
      } else if (chosenType === "drone") {
        speed = 0.95;
        health = 20;
        radius = 14;
        color = "#06b6d4"; // Cyan
      } else {
        speed = 1.1;
        health = 60;
        radius = 22;
        color = "#d946ef"; // Fuchsia
      }

      enemiesRef.current.push({
        id: Math.random().toString(),
        type: chosenType,
        x,
        y,
        radius,
        speed,
        health,
        maxHealth: health,
        angle: 0,
        shootCooldown: chosenType === "drone" ? 2200 : undefined,
        color,
        scoreValue: chosenType === "rickshaw" ? 20 : chosenType === "drone" ? 15 : 40,
      });
    };

    const updatePhysics = (dt: number) => {
      const p = playerRef.current;
      const keys = keysRef.current;

      // Handle Character Active Cooldown Timers
      if (p.abilityCooldownLeft > 0) {
        p.abilityCooldownLeft = Math.max(0, p.abilityCooldownLeft - dt);
        setHudCooldown(Math.round(p.abilityCooldownLeft / 1000));
      }
      if (p.abilityActiveLeft > 0) {
        p.abilityActiveLeft = Math.max(0, p.abilityActiveLeft - dt);
        setHudAbilityActive(Math.round(p.abilityActiveLeft / 100));
        
        if (p.abilityActiveLeft <= 0) {
          p.isSprinting = false;
          p.isShieldActive = false;
        }
      }

      // Restore Chai Dhaba health recharge status
      const dhaba = dhabaRef.current;
      if (!dhaba.hasActiveChai) {
        dhaba.rechargeTimer -= dt;
        if (dhaba.rechargeTimer <= 0) {
          dhaba.hasActiveChai = true;
          triggerCommentary(`Bhaiyo aur behno, ${dhaba.name} par fresh hot chai path bhada tayar hai!`, "system");
        }
      }

      // Rotate/Move player input speed multipliers
      let moveSpeed = p.speed;
      if (p.isSprinting && selectedCharacter.id === "karan") {
        moveSpeed = p.speed * 2.8; // sprint super fast
      }

      let dx = 0;
      let dy = 0;

      if (keys["w"] || keys["arrowup"]) dy = -1;
      if (keys["s"] || keys["arrowdown"]) dy = 1;
      if (keys["a"] || keys["arrowleft"]) dx = -1;
      if (keys["d"] || keys["arrowright"]) dx = 1;

      // Normalize diagonal speeds
      if (dx !== 0 && dy !== 0) {
        const len = Math.sqrt(dx * dx + dy * dy);
        dx /= len;
        dy /= len;
      }

      p.x += dx * moveSpeed;
      p.y += dy * moveSpeed;

      // Angle of face rotation depending on travel direction
      if (dx !== 0 || dy !== 0) {
        p.angle = Math.atan2(dy, dx);
      }

      // Bound player inside canvas box boundaries
      const cW = canvas.width;
      const cH = canvas.height;
      if (p.x < p.radius) p.x = p.radius;
      if (p.x > cW - p.radius) p.x = cW - p.radius;
      if (p.y < p.radius) p.y = p.radius;
      if (p.y > cH - p.radius) p.y = cH - p.radius;

      // TRIGGER SPECIAL CHARACTER ABILITY CAPABILITIES
      if (keys[" "] && p.abilityCooldownLeft <= 0) {
        p.abilityCooldownLeft = selectedCharacter.abilityCooldown;
        
        if (selectedCharacter.id === "karan") {
          // Karan Kabaddi Tackle / Sprint Speed boost
          p.isSprinting = true;
          p.abilityActiveLeft = 1200; // duration is 1.2s
          triggerCommentary("Karan activated DHASU TACKLE! Kabaddi sprint in full mode!", "combat");
        } else if (selectedCharacter.id === "mira") {
          // Mira Holographic Durga Barrier DEFENSE
          p.isShieldActive = true;
          p.abilityActiveLeft = 2500; // 2.5s duration
          triggerCommentary("Mira deployed Durga Hologrid field! Nothing is passing this!", "combat");
        } else if (selectedCharacter.id === "dev") {
          // Dev cyber chaiwala: releases hot steam wave that clears/damages nearby enemies
          p.abilityActiveLeft = 1500;
          triggerCommentary("Dev activated scale chai-steam ring! Hot steam everywhere!", "combat");
          // Blast physics
          enemiesRef.current.forEach((enemy) => {
            const dist = Math.hypot(enemy.x - p.x, enemy.y - p.y);
            if (dist < 150) {
              const pushAngle = Math.atan2(enemy.y - p.y, enemy.x - p.x);
              enemy.x += Math.cos(pushAngle) * 80;
              enemy.y += Math.sin(pushAngle) * 80;
              enemy.health -= 25; // deal burst damage
            }
          });
        } else if (selectedCharacter.id === "zoya") {
          // Zoya raga sonic stun wave
          p.abilityActiveLeft = 1400;
          triggerCommentary("Zoya strummed Sitar Raga shockwave! Sonic electromagnetic disruptions active!", "combat");
          enemiesRef.current.forEach((enemy) => {
            const dist = Math.hypot(enemy.x - p.x, enemy.y - p.y);
            if (dist < 180) {
              enemy.speed = enemy.speed * 0.1; // slow down significantly
              enemy.health -= 15;
              setTimeout(() => {
                enemy.speed = enemy.speed * 10; // reboot speed
              }, 2000);
            }
          });
        }
      }

      // Check Dhaba health healing collisions
      if (dhaba.hasActiveChai) {
        // Player overlaps dhaba bounds
        if (
          p.x + p.radius > dhaba.x &&
          p.x - p.radius < dhaba.x + dhaba.width &&
          p.y + p.radius > dhaba.y &&
          p.y - p.radius < dhaba.y + dhaba.height
        ) {
          p.health = Math.min(p.maxHealth, p.health + 45);
          setHudHealth(p.health);
          dhaba.hasActiveChai = false;
          dhaba.rechargeTimer = 8000; // takes 8 seconds to brew new batch
          triggerCommentary("Visited Neon Dhaba! Free hot chai + samosa recharging cells instantly!", "system");
        }
      }

      // Enemy spawn loop control
      enemySpawnTimer += dt;
      let limit = 2000; // spawn every 2s
      if (timeLeft < 40) limit = 1400; // faster waves
      if (timeLeft < 20) limit = 900;

      if (enemySpawnTimer >= limit) {
        spawnEnemyType();
        enemySpawnTimer = 0;
      }

      // Update bullets
      for (let i = bulletsRef.current.length - 1; i >= 0; i--) {
        const b = bulletsRef.current[i];
        b.x += b.vx;
        b.y += b.vy;

        // Remove offscreen lasers
        if (b.x < 0 || b.x > cW || b.y < 0 || b.y > cH) {
          bulletsRef.current.splice(i, 1);
          continue;
        }

        // Hit player checks (if bullet is launched from rogue drone)
        if (!b.fromPlayer) {
          const distToPlayer = Math.hypot(b.x - p.x, b.y - p.y);
          if (distToPlayer < p.radius + b.radius) {
            bulletsRef.current.splice(i, 1);
            
            // Deflect with shield if Mira is active!
            if (p.isShieldActive && selectedCharacter.id === "mira") {
              // block bullet, no damage
              p.score += 5;
              setScore(p.score);
              continue;
            }

            p.health = Math.max(0, p.health - b.damage);
            setHudHealth(p.health);
            triggerCommentary("Uff, dushman ke laser weapon ne target kiya! Low energy!", "combat");

            if (p.health <= 0) {
              setGameResult("lose");
              triggerCommentary("Oh ho! Health drained out completely! Sector compromised!", "alert");
            }
            continue;
          }
        }
      }

      // Update enemies physics
      for (let i = enemiesRef.current.length - 1; i >= 0; i--) {
        const e = enemiesRef.current[i];
        
        // Face player angle calculation
        const angleToPlayer = Math.atan2(p.y - e.y, p.x - e.x);
        e.angle = angleToPlayer;

        // Move towards player
        e.x += Math.cos(angleToPlayer) * e.speed;
        e.y += Math.sin(angleToPlayer) * e.speed;

        // Shoot lasers logic for aerial drones
        if (e.type === "drone" && e.shootCooldown !== undefined) {
          e.shootCooldown -= dt;
          if (e.shootCooldown <= 0) {
            e.shootCooldown = 2500; // fire every 2.5s
            bulletsRef.current.push({
              x: e.x,
              y: e.y,
              vx: Math.cos(angleToPlayer) * 4.5,
              vy: Math.sin(angleToPlayer) * 4.5,
              radius: 5,
              damage: 12,
              color: "#ef4444",
              fromPlayer: false,
            });
          }
        }

        // Collision Enemy with Player checks
        const dist = Math.hypot(e.x - p.x, e.y - p.y);
        if (dist < p.radius + e.radius) {
          
          // CASE 1: Karan tackles enemy during active Kabaddi rush sprint
          if (p.isSprinting && selectedCharacter.id === "karan") {
            // instant heavy tackle, smash enemy
            e.health -= 100;
            p.score += e.scoreValue * 2;
            setScore(p.score);
            spawnCyberSamosa(e.x, e.y);
            triggerCommentary("Boom! Karan smashed that rogue vehicle with a flying tackle!", "combat");
            
            // Push any survivors backwards
            e.x += Math.cos(angleToPlayer) * 120;
            e.y += Math.sin(angleToPlayer) * 120;
          } 
          // CASE 2: Mira deflects melee colliders with active neon shield
          else if (p.isShieldActive && selectedCharacter.id === "mira") {
            e.health -= 15;
            e.x -= Math.cos(angleToPlayer) * 100;
            e.y -= Math.sin(angleToPlayer) * 100;
          }
          // CASE 3: Standard impact, player takes damage from colliding enemy
          else {
            e.health -= 20; // damage enemy on recoil too
            p.health = Math.max(0, p.health - 18);
            setHudHealth(p.health);
            triggerCommentary("Ouch! Rickshaw collides into us! Guard high!", "combat");

            if (p.health <= 0) {
              setGameResult("lose");
              triggerCommentary("Defeat under waves. Rogue units hijacked the sectors.", "alert");
            }
          }
        }

        // Enemy dies checks
        if (e.health <= 0) {
          p.score += e.scoreValue;
          setScore(p.score);
          spawnCyberSamosa(e.x, e.y);
          enemiesRef.current.splice(i, 1);
          continue;
        }
      }

      // Update Samosa Collectibles collision
      for (let i = collectiblesRef.current.length - 1; i >= 0; i--) {
        const item = collectiblesRef.current[i];
        item.glowTime += 0.05;
        
        const distToPlayer = Math.hypot(item.x - p.x, item.y - p.y);
        if (distToPlayer < p.radius + item.radius) {
          p.score += item.value;
          setScore(p.score);
          
          // minor health micro-rebuild on samosas!
          p.health = Math.min(p.maxHealth, p.health + 3);
          setHudHealth(p.health);

          collectiblesRef.current.splice(i, 1);
          continue;
        }
      }
    };

    const renderScene = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 1. Draw Map Cyber-Grid Background (Custom styled colors per map selection)
      ctx.fillStyle = "#020617"; // ultra dark slate base
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Grid draw
      ctx.strokeStyle = selectedMap.id === "Neo-Mumbai" ? "rgba(59, 130, 246, 0.12)" : 
                        selectedMap.id === "Neo-Jaipur" ? "rgba(236, 72, 153, 0.12)" : 
                        "rgba(245, 158, 11, 0.12)";
      ctx.lineWidth = 1;
      const gridSize = 40;
      for (let x = 0; x < canvas.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      // Draw Hawa Mahal sandstone palace motifs at corners if Neo-Jaipur is selected
      if (selectedMap.id === "Neo-Jaipur") {
        ctx.fillStyle = "rgba(244, 63, 94, 0.04)";
        ctx.beginPath();
        ctx.arc(0, 0, 160, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(canvas.width, canvas.height, 160, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Draw Interactive Neon Dhaba Structure
      const dhaba = dhabaRef.current;
      ctx.fillStyle = "rgba(15, 23, 42, 0.9)"; // solid backing
      ctx.fillRect(dhaba.x, dhaba.y, dhaba.width, dhaba.height);
      
      // glowing border
      ctx.lineWidth = 3;
      ctx.strokeStyle = dhaba.hasActiveChai ? "#10b981" : "#475569"; // active green vs charging slate
      ctx.strokeRect(dhaba.x, dhaba.y, dhaba.width, dhaba.height);

      // Neon sign
      ctx.fillStyle = dhaba.hasActiveChai ? "#34d399" : "#64748b";
      ctx.font = "bold 11px 'Space Grotesk', monospace";
      ctx.textAlign = "center";
      ctx.fillText("NEON CHAI DHABA", dhaba.x + dhaba.width / 2, dhaba.y + 25);
      
      ctx.fillStyle = dhaba.hasActiveChai ? "#fbbf24" : "#475569";
      ctx.font = "9px 'JetBrains Mono', monospace";
      ctx.fillText(dhaba.hasActiveChai ? "🔥 FREE CHAI/SAMOSA" : "☕ BREWING CHAI...", dhaba.x + dhaba.width / 2, dhaba.y + 45);

      // 3. Draw Samosa Collectibles! (Neon orange glowing triangles!)
      collectiblesRef.current.forEach((item) => {
        const floatOffset = Math.sin(item.glowTime) * 3;
        ctx.save();
        ctx.translate(item.x, item.y + floatOffset);
        
        // draw triangle Samosa shape
        ctx.beginPath();
        ctx.moveTo(0, -item.radius);
        ctx.lineTo(item.radius, item.radius);
        ctx.lineTo(-item.radius, item.radius);
        ctx.closePath();
        
        ctx.fillStyle = "#f97316"; // bright orange samosa fill
        ctx.shadowBlur = 15;
        ctx.shadowColor = "#f97316";
        ctx.fill();
        
        // glowing outline
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.restore();
      });

      // 4. Draw Lasers / Bullets
      bulletsRef.current.forEach((b) => {
        ctx.save();
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.fillStyle = b.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = b.color;
        ctx.fill();
        ctx.restore();
      });

      // 5. Draw Enemies (Cyber-Rickshaws & Air Drones)
      enemiesRef.current.forEach((e) => {
        ctx.save();
        ctx.translate(e.x, e.y);
        ctx.rotate(e.angle);

        if (e.type === "rickshaw") {
          // SPECIFIC ART ACTION: Futuristic Cyber Autorickshaw Yellow-Black chassis!
          // Cab compartment shape
          ctx.beginPath();
          ctx.moveTo(-18, -12);
          ctx.lineTo(6, -12);
          ctx.lineTo(16, 0); // sleek frontend nose cone
          ctx.lineTo(6, 12);
          ctx.lineTo(-18, 12);
          ctx.closePath();
          ctx.fillStyle = "#1e293b"; // black chassis back
          ctx.fill();

          // Yellow hood styling cover
          ctx.beginPath();
          ctx.moveTo(-6, -12);
          ctx.lineTo(6, -12);
          ctx.lineTo(14, 0);
          ctx.lineTo(6, 12);
          ctx.lineTo(-6, 12);
          ctx.closePath();
          ctx.fillStyle = e.color; // autorickshaw yellow
          ctx.shadowBlur = 8;
          ctx.shadowColor = e.color;
          ctx.fill();

          // Neon headlight pointer beam
          ctx.beginPath();
          ctx.moveTo(15, -4);
          ctx.lineTo(35, -15);
          ctx.lineTo(35, 15);
          ctx.lineTo(15, 4);
          ctx.closePath();
          const lightGlow = ctx.createLinearGradient(15, 0, 35, 0);
          lightGlow.addColorStop(0, "rgba(6, 182, 212, 0.4)");
          lightGlow.addColorStop(1, "rgba(6, 182, 212, 0)");
          ctx.fillStyle = lightGlow;
          ctx.fill();

          // Wheels
          ctx.fillStyle = "#0f172a";
          ctx.fillRect(-14, -14, 8, 3);
          ctx.fillRect(-14, 11, 8, 3);
          ctx.fillRect(8, -2, 5, 4); // single front wheel
          
        } else if (e.type === "drone") {
          // Drone drawing: cyan core with rotating structural rotor blades
          ctx.beginPath();
          ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
          ctx.fillStyle = "#0f172a";
          ctx.fill();
          ctx.strokeStyle = e.color; // neon cyan
          ctx.lineWidth = 2.5;
          ctx.stroke();

          // Inner laser glowing core ring
          ctx.beginPath();
          ctx.arc(0, 0, 6, 0, Math.PI * 2);
          ctx.fillStyle = e.color;
          ctx.shadowBlur = 12;
          ctx.shadowColor = e.color;
          ctx.fill();

          // rotor blade arms
          ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(-16, -16);
          ctx.lineTo(16, 16);
          ctx.moveTo(16, -16);
          ctx.lineTo(-16, 16);
          ctx.stroke();

        } else {
          // Security Heavy Droid
          ctx.beginPath();
          ctx.rect(-15, -15, 30, 30);
          ctx.fillStyle = "#334155";
          ctx.fill();
          ctx.strokeStyle = e.color;
          ctx.lineWidth = 3;
          ctx.stroke();
          
          // red visor eye slot
          ctx.fillStyle = "#ef4444";
          ctx.fillRect(-10, -5, 20, 4);
        }

        // Enemy Health miniature bar overlay helper
        if (e.health < e.maxHealth) {
          ctx.fillStyle = "#334155";
          ctx.fillRect(-18, -20, 36, 4);
          ctx.fillStyle = "#ef4444";
          ctx.fillRect(-18, -20, 36 * (e.health / e.maxHealth), 4);
        }

        ctx.restore();
      });

      // 6. DRAW THE HERO PLAYER ENTITY
      const p = playerRef.current;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);

      // Trailing after-images ghost if Karan is sprinting physically
      if (p.isSprinting && selectedCharacter.id === "karan") {
        ctx.beginPath();
        ctx.arc(-15, 0, p.radius - 2, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(249, 115, 22, 0.2)";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(-30, 0, p.radius - 4, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(249, 115, 22, 0.08)";
        ctx.fill();
      }

      // Draw glowing background character special aura field
      const auraGrad = ctx.createRadialGradient(0, 0, p.radius - 4, 0, 0, p.radius + 15);
      auraGrad.addColorStop(0, selectedCharacter.accentColor);
      auraGrad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(0, 0, p.radius + 15, 0, Math.PI * 2);
      ctx.fill();

      // Core Player Circular Shell
      ctx.beginPath();
      ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = "#0f172a"; // deep charcoal backup
      ctx.fill();
      ctx.strokeStyle = selectedCharacter.accentColor;
      ctx.lineWidth = 3.5;
      ctx.stroke();

      // Custom Glyph Emblem Text Inside circle
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 13px 'Space Grotesk', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      // Rotate emoji counter back so symbols remain straight up visually
      ctx.save();
      ctx.rotate(-p.angle);
      ctx.fillText(selectedCharacter.name[0], 0, 1);
      ctx.restore();

      // Facing orientation arrow
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(p.radius - 3, -4);
      ctx.lineTo(p.radius + 5, 0);
      ctx.lineTo(p.radius - 3, 4);
      ctx.stroke();

      // 7. Draw Active Ability Holograms around player
      if (p.isShieldActive && selectedCharacter.id === "mira") {
        // Cyan Durga Hologrid Forcefield expanding sphere
        ctx.shadowBlur = 20;
        ctx.shadowColor = "#06b6d4";
        ctx.strokeStyle = "rgba(6, 182, 212, 0.85)";
        ctx.lineWidth = 4;
        
        ctx.beginPath();
        ctx.arc(0, 0, p.radius + 32, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = "rgba(6, 182, 212, 0.3)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius + 40, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (selectedCharacter.id === "dev" && p.abilityActiveLeft > 0) {
        // Emerald Chai Steam Wave expansion ring
        ctx.strokeStyle = "rgba(16, 185, 129, 0.6)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 150 - (p.abilityActiveLeft / 1500) * 80, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (selectedCharacter.id === "zoya" && p.abilityActiveLeft > 0) {
        // Sitar shockwaves cascading
        ctx.strokeStyle = "rgba(217, 70, 239, 0.55)";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, 180 - (p.abilityActiveLeft / 1400) * 110, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.restore();
    };

    // Begin Loop ticker
    animId = requestAnimationFrame(mainGameLoop);

    return () => {
      cancelAnimationFrame(animId);
      clearInterval(timerInterval);
    };
  }, [isPlaying, gameResult, timeLeft, selectedCharacter, selectedMap]);

  return (
    <div className="w-full space-y-6 animate-fade-in">
      {/* Top Controls HUD Panel strip */}
      <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-4 flex flex-wrap justify-between items-center gap-4 shadow-xl">
        <div className="flex items-center gap-4">
          <button
            onClick={onExitGame}
            className="px-4 py-1.5 cursor-pointer bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 font-mono text-xs uppercase tracking-wider rounded-lg transition"
          >
            ← Exit Sector
          </button>
          
          <div className="text-sm font-sans text-slate-400">
            Sector: <span className="text-white font-bold uppercase">{selectedMap.name}</span>
          </div>
        </div>

        {/* Dynamic HUD numeric indicators */}
        <div className="flex items-center gap-6">
          <div className="text-center">
            <div className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Time Remaining</div>
            <div className="text-2xl font-mono font-bold text-white tracking-tight flex items-center justify-center gap-1">
              {timeLeft} <span className="text-xs text-slate-500 font-normal">SEC</span>
            </div>
          </div>

          <div className="h-8 w-[1px] bg-slate-800" />

          <div className="text-center">
            <div className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Digital Samosas / Score</div>
            <div className="text-2xl font-mono font-bold text-orange-500 tracking-tight flex items-center justify-center gap-1">
              ✨ {score}
            </div>
          </div>
        </div>
      </div>

      {/* Main Sandbox Area split */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Play Space Canvas Frame */}
        <div className="lg:col-span-3 space-y-4">
          
          <div 
            ref={containerRef} 
            className="w-full bg-slate-950 rounded-2xl overflow-hidden border border-slate-800/80 relative shadow-2xl"
          >
            {/* Canvas overlay overlays for Tutorial instructions */}
            {showTutorial && isPlaying && !gameResult && (
              <div className="absolute inset-0 bg-slate-950/90 flex flex-col items-center justify-center p-6 text-center z-20 animate-fade-in select-none">
                <div className="max-w-md space-y-5">
                  <div className="w-12 h-12 bg-orange-600/10 border border-orange-500 rounded-2xl flex items-center justify-center mx-auto text-orange-500">
                    <Flame className="w-6 h-6 animate-pulse" />
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="text-xl font-bold text-white uppercase">Sector Defense Briefing</h3>
                    <p className="text-xs text-slate-400 font-sans leading-relaxed">
                      Control <span className="font-bold text-white">{selectedCharacter.name}</span> using <span className="font-mono text-orange-400 font-bold px-1 py-0.5 bg-slate-900 rounded">W A S D</span> or <span className="font-mono text-orange-400 font-bold px-1 py-0.5 bg-slate-900 rounded">ARROW KEYS</span>.
                    </p>
                    <p className="text-xs text-slate-400 font-sans leading-relaxed">
                      Trigger special tactical ability <span className="text-cyan-400 font-bold">"{selectedCharacter.abilityName}"</span> by tapping <span className="font-mono text-cyan-400 font-bold px-1.5 py-0.5 bg-slate-900 rounded">SPACE</span>.
                    </p>
                    <div className="p-3 bg-indigo-950/40 border border-indigo-900/50 rounded-xl mt-2 text-[11px] text-indigo-300">
                      💡 <strong>Dhaba Pro-Tip:</strong> Slide into the glowing green <strong>{selectedMap.dhabaName}</strong> at the top of the map to heal and brew high-energy cups of chai!
                    </div>
                  </div>

                  <button
                    onClick={() => setShowTutorial(false)}
                    className="px-6 py-2.5 cursor-pointer bg-gradient-to-r from-orange-500 to-pink-500 text-white font-bold rounded-lg text-xs uppercase hover:brightness-110 tracking-widest transition"
                  >
                    Fight Rogues Now
                  </button>
                </div>
              </div>
            )}

            {/* End Game Victory overlay */}
            {gameResult === "win" && (
              <div className="absolute inset-0 bg-indigo-950/95 flex flex-col items-center justify-center p-6 text-center z-20 animate-fade-in select-none">
                <div className="max-w-md space-y-4">
                  <div className="w-16 h-16 bg-yellow-500/10 border-2 border-yellow-500 rounded-full flex items-center justify-center mx-auto text-yellow-400 shadow-[0_0_20px_rgba(234,179,8,0.2)]">
                    <Award className="w-10 h-10 animate-bounce" />
                  </div>
                  
                  <div className="space-y-1">
                    <h3 className="text-3xl font-bold text-white uppercase">VICTORY BHAVA!</h3>
                    <p className="text-sm font-mono text-yellow-400">Sector Restored by {selectedCharacter.name}</p>
                    <p className="text-xs text-slate-300 mt-2">
                      Sutradhar awards you the title of 2050 Cyber-Kabaddi Master! You collected <span className="text-orange-400 font-bold">{score}</span> points.
                    </p>
                  </div>

                  <div className="flex gap-4 justify-center pt-2">
                    <button
                      onClick={restartGameInSector}
                      className="px-6 py-2.5 cursor-pointer bg-white text-slate-950 font-bold rounded-lg text-xs uppercase hover:bg-slate-100 transition flex items-center gap-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Replay Sector
                    </button>
                    <button
                      onClick={onExitGame}
                      className="px-6 py-2.5 cursor-pointer bg-slate-900 border border-slate-800 text-white font-bold rounded-lg text-xs uppercase hover:bg-slate-850 transition"
                    >
                      Character Selection
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* End Game Defeat overlay */}
            {gameResult === "lose" && (
              <div className="absolute inset-0 bg-red-950/95 flex flex-col items-center justify-center p-6 text-center z-20 animate-fade-in select-none">
                <div className="max-w-md space-y-4">
                  <div className="w-16 h-16 bg-red-600/10 border-2 border-red-500 rounded-full flex items-center justify-center mx-auto text-red-500">
                    <AlertTriangle className="w-9 h-9 animate-pulse" />
                  </div>
                  
                  <div className="space-y-1">
                    <h3 className="text-3xl font-bold text-white uppercase">MISSION FAILED!</h3>
                    <p className="text-sm font-mono text-red-400">Defense Bypassed at {selectedMap.name}</p>
                    <p className="text-xs text-slate-300 mt-2">
                      The rogue cyber-autorickshaws and droids overwhelmed your defense lines. Sutradhar says: "Koi baat nahi, try once again!"
                    </p>
                  </div>

                  <div className="flex gap-4 justify-center pt-2">
                    <button
                      onClick={restartGameInSector}
                      className="px-6 py-2.5 cursor-pointer bg-red-600 text-white font-bold rounded-lg text-xs uppercase hover:bg-red-500 transition flex items-center gap-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Fight Again
                    </button>
                    <button
                      onClick={onExitGame}
                      className="px-6 py-2.5 cursor-pointer bg-slate-900 border border-slate-800 text-white font-bold rounded-lg text-xs uppercase hover:bg-slate-850 transition"
                    >
                      Tactical HQ
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Interactive Canvas Grid */}
            <canvas
              ref={canvasRef}
              width={800}
              height={500}
              className="w-full h-auto max-h-[500px] block pointer-events-none"
            />
          </div>
        </div>

        {/* Sidebar Tactical HUD Controls indicators */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-5 space-y-6 shadow-xl">
            <h3 className="text-sm font-mono font-bold tracking-widest text-slate-400 uppercase border-b border-slate-900 pb-2 flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-orange-500" /> Active HUD Telemetry
            </h3>

            {/* Stats list */}
            <div className="space-y-5">
              {/* Nano Armor integrity */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400 font-sans">Nano Armor Integrity</span>
                  <span className={`font-mono font-bold ${hudHealth < 30 ? "text-red-500 animate-pulse" : "text-emerald-400"}`}>
                    {hudHealth}%
                  </span>
                </div>
                <div className="w-full h-3 bg-slate-900 border border-slate-800 rounded-full overflow-hidden p-0.5">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      hudHealth < 30 ? "bg-red-500" : hudHealth < 60 ? "bg-yellow-500" : "bg-emerald-500"
                    }`}
                    style={{ width: `${hudHealth}%` }}
                  />
                </div>
              </div>

              {/* Tactical ability cooldown bar */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400 font-sans flex items-center gap-1">
                    <Shield className="w-3.5 h-3.5 text-cyan-400" />
                    {selectedCharacter.abilityName}
                  </span>
                  <span className="font-mono text-slate-300 text-xs">
                    {hudCooldown > 0 ? `${hudCooldown}s` : "READY"}
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden relative">
                  <div
                    className={`h-full bg-cyan-500 transition-all duration-100 ${
                      hudCooldown > 0 ? "opacity-30" : "opacity-100"
                    }`}
                    style={{
                      width: hudCooldown > 0 ? `${(hudCooldown / (selectedCharacter.abilityCooldown / 1000)) * 100}%` : "100%",
                    }}
                  />
                </div>
                
                {hudAbilityActive > 0 && (
                  <div className="flex items-center gap-1 p-2 bg-cyan-950/30 border border-cyan-500/20 rounded-lg text-[10px] text-cyan-400 font-mono animate-pulse uppercase">
                    💥 ABILITY ACTIVE! {hudAbilityActive} ticks left
                  </div>
                )}
              </div>
            </div>

            {/* In-Game Samosa conversion exchange reference info */}
            <div className="p-3.5 bg-slate-900/40 border border-slate-900 rounded-xl space-y-2">
              <h4 className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest">
                Field Intel Symbols
              </h4>
              <div className="space-y-1.5 text-xs text-slate-400">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-yellow-500" /> Cyber-Rickshaws (Chasing)
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-cyan-500" /> Drone Sentry (Shoots Laser)
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-orange-500">✨</span> Cyber Samosa (+15 Score, Heal)
                </div>
                <div className="text-[10px] text-slate-500 border-t border-slate-900 pt-2 italic leading-normal">
                  "Use Karan's tackle to destroy rickshaws immediately. Deploy Mira's shield to deflect laser bullet storms."
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
