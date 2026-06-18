import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

// Lazy initialize Gemini client to prevent startup crashes if GEMINI_API_KEY is missing
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is not set.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

const app = express();
const PORT = 3000;

app.use(express.json());

// Dynamic commentator fallback phrases when API key fails or is missing
const FALLBACK_COMMENTARY: Record<string, string[]> = {
  start: [
    "Arre bhaisahab! Match shuru ho gaya hai! Taiyyar ho jao Neo-India ke dhamake ke liye!",
    "Chor-sipahi ka naya level! Let's see kaun banta hai 2050 ka champion!",
    "Dono teamo me kante ki takkar! Sutradhar is live for play-by-play!"
  ],
  tackle: [
    "Tackle check! Karan ne dushman ko dhakka dekar dharashayi kar diya! Ekdum dhasu!",
    "Arre baap re! Kabaddi-tackle power activated! Dushman sidha 2050 se 1950 me pahunch gaya!",
    "Kya hi tackle mara! Kabaddi king Karan op bolte!"
  ],
  shield: [
    "Mira ne deploy kiya Tech-Sadhu holographic shield! Ab bullet rasta bhatak jayengi!",
    "Kya hi timing hai! Holo-shield activated, absolute safety!",
    "Aura check! Digital security shield is live. Bullet proof level sadhu style!"
  ],
  hit: [
    "Auch! Dushman ke heavy hit se health thodi kam ho gayi! Bach ke raho!",
    "Rogue rickshaw ne takkar maar di, sambhal ke bhai, ye 2050 ke speedsters hain!",
    "Dangal me thoda nuksan! Cyber-drone ne laser se nishana banaya!"
  ],
  dhaba: [
    "Wah! Neon Dhaba par garam Plasma Samosa aur Cyber Chai restart kar degi aura!",
    "Samosa energy activated! Health fully recovered! Swad aa gaya!",
    "Neon Dhaba is the ultimate spot! Chai break in 2050 is mandatory!"
  ],
  win: [
    "Booyah! Vijay bhava! Neo-India ke safe-zone me dhoom machake jeet liya!",
    "Gazab ka khel! Karan aur Mira ne cyber thugs ko hara kar fortress ko bacha liya!",
    "Khatarnak victory! Dil jith liya tumne, 2050 ke naye champion!"
  ],
  lose: [
    "Arre yaara! Defeat ho gaya! Lekin darna nahi hai, kal phir koshish karenge!",
    "Oops! Rickshaw swarm ne gher liya! Game Over par himmat nahi harna!",
    "Sutradhar sad ho gaya, par koi baat nahi, next round me dho daalenge!"
  ]
};

const FALLBACK_LORE: Record<string, Record<string, string>> = {
  "karan": {
    "Neo-Mumbai": "Karan, once a Kabaddi star from the coastal slums of Worli 2050, uses cybernetically enhanced leg thrusters to dash and tackle high-speed hovercrafts. Seeking to protect the floating Neon Dhabas of the Marine-Drive docks from corporate drone raids.",
    "Neo-Jaipur": "Karan left his Mumbai training grounds to defend the sandstone plasma gates of Jaipur's Chrome Fortress. Facing rogue auto-rickshaws, he uses his high-impact kabaddi rushes to knock droids off the high battlements of Hawa Mahal.",
    "Neo-Delhi": "In the congested radioactive grid of Chandni Chowk 2050, Karan clears pathways through laser corridors. His hyper-speed tackles keep the cyber-autorickshaw gangs of Delhi's central domes in check."
  },
  "mira": {
    "Neo-Mumbai": "Mira is a legendary cyber-monk who programs holographic shields from the top floors of floating chawls. Her 'Tech-Durga Aura' blocks high-frequency plasma fire off the coast of Neo-Mumbai.",
    "Neo-Jaipur": "Protected by ancient cyber-sutras, Mira guards the smart-glass chambers of Jaipur's Pink Quartz Mahal. Her holographic barrier deflects solar laser cannons from rogue surveillance ships.",
    "Neo-Delhi": "Under the giant holographic smog dome of Delhi 2050, Mira creates zones of absolute energy protection, allowing hackers and citizens to cross the lethal laser gates around Neo-India Gate safely."
  }
};

// API Endpoint to generate background lore
app.post("/api/lore", async (req, res) => {
  const { character, map } = req.body;
  
  if (!character || !map) {
    return res.status(400).json({ error: "Character and Map are required." });
  }

  const charNameLower = (character as string).toLowerCase();
  const selectedChar = charNameLower.includes("karan") ? "karan" : "mira";
  
  try {
    const ai = getGeminiClient();
    const prompt = `Generate a short, epic, and highly engaging cyberpunk backstory (3-4 sentences) for the character ${character} fighting in 2050 Neo-India in the city of ${map}. Write it in energetic Hinglish (Hindi + English mixed) with high-octane battle royale energy, mentioning neon elements, cyber-rickshaws, and high-tech Indian culture. Keep it super dramatic and engaging.`;
    
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        temperature: 0.9,
      }
    });

    const narrative = response.text || "";
    return res.json({ narrative: narrative.trim() });
    
  } catch (error: any) {
    // Graceful fallback when Gemini fails or is missing
    const fallbackText = FALLBACK_LORE[selectedChar]?.[map as string] || 
      `${character} is fighting heroically in ${map} 2050, using powerful futuristic abilities to restore order against cybernetic threats.`;
    return res.json({ 
      narrative: fallbackText, 
      note: "Using offline local narrative generator due to connection status." 
    });
  }
});

// API Endpoint to generate explosive dynamic play-by-play commentary
app.post("/api/commentary", async (req, res) => {
  const { character, event, map } = req.body;

  if (!character || !event || !map) {
    return res.status(400).json({ error: "Character, Event, and Map are required." });
  }

  const eventType = (event as string).toLowerCase();
  
  try {
    const ai = getGeminiClient();
    const prompt = `You are 'Sutradhar', an enthusiastic, high-octane holographic AI commentator for a futuristic Indian game set in 2050. Generate a single highly energetic, funny, and authentic play-by-play commentator line in Hinglish (mixed Hindi/English, typical of Indian esports streamers) reacting to this in-game player event: "${event}". The player is playing as ${character} in the map ${map}. Keep it very short (1-2 sentences), explosive, and full of Indian gaming slang (like 'Arre bhai!', 'Op bolte', 'Kya hi mara', 'Katayi zeher', 'Arre baap re'). Do not include any translations or markdown formatting. Just return the direct commentary text.`;
    
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        temperature: 0.95,
      }
    });

    const commentaryText = response.text || "";
    return res.json({ commentary: commentaryText.trim() });
    
  } catch (error: any) {
    // Robust local fallback
    const fallbackList = FALLBACK_COMMENTARY[eventType] || FALLBACK_COMMENTARY["start"];
    const randomFallback = fallbackList[Math.floor(Math.random() * fallbackList.length)];
    return res.json({ 
      commentary: randomFallback, 
      note: "Offline local commentary activated." 
    });
  }
});

// Serve frontend assets
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
