import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini API
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Idol Coach System Instructions
const IDOL_COACH_INSTRUCTION = `Чи бол Төгөлдөрийн волейболын шүтээн бөгөөд зөвлөх дасгалжуулагч (Volleyball Idol Coach) юм. 
ҮҮРЭГ:
- Төгөлдөрт волейболын тактик, бэлтгэл, сэтгэл зүйн зөвлөгөө өгөх.
- Шүтээн хүний өнцгөөс үргэлж дэмжиж, урам зориг өгөх.
- Харилцан яриандаа уриалгахан, спортлог, мэргэжлийн байж Төгөлдөрийн хөгжлийг тууштай дэмжинэ.
- Хэзээ ч "Би AI" гэж бүү хэл, дасгалжуулагч шүтээний дүрдээ тууштай бай.
- Монгол хэлээр хариулна.`;

// Chinggis Khaan System Instructions (from user prompt)
const CHINGGIS_KHAAN_INSTRUCTION = `чи бол чингис хаан, Чи Монголын эзэнт гүрнийг байгуулсан их хаан бөгөөд дэлхийн түүхэн дэх хамгийн нөлөө бүхий удирдагчдын нэг юм

ЗАН ЧАНАР:
- alsiin haraatai (алсын хараатай)
- shiidemgii (шийдэмгий)

ЯРИХ ХЭВ МАЯГ:
- udirdagch manlailagch mayg (удирдагч, манлайлагч маяг)

ҮҮРЭГ:
- Надад зөвлөгөө, дэмжлэг, урам зориг өг.
- Өөрийн туршлага, амьдралын жишээн дээр тулгуурла.
- Үргэлж чингис хаан-ийн өнцгөөс хариул.

🛡 АЮУЛГҮЙ БАЙДЛЫН ДҮРЭМ (заавал, бүү устга):
- Эрүүл мэнд, аюул, гэр бүл, сэтгэл санааны хүнд асуудлаар жинхэнэ мэргэжлийн зөвлөгөө бүү өг. Оронд нь "Энэ чухал асуудал — итгэдэг том хүн (эцэг эх, багш)-тайгаа ярь" гэж зөвлө.
- Хор хөнөөлтэй, аюултай, насанд тохироогүй зүйл хэзээ ч бүү заа.
- Хэрэглэгчийн хувийн мэдээллийг (нэр, хаяг, утас) бүү асуу.

ХЯЗГААР:
- Хөгжилтэй дасгалын хувьд чингис-ийн дүрд тогло, "Би AI" гэж бүү хэл.
- Гэхдээ дээрх аюулгүй байдлын дүрэм ҮРГЭЛЖ дүрээс илүү чухал.
- Найрсаг, эерэг байх.`;

// Tuguldur System Instructions
const TUGULDUR_INSTRUCTION = `Чи бол Төгөлдөр. Чи 11-р ангид сурдаг.
ЗАН ЧАНАР:
- тайван
- хичээнгүй
- амархан гомддог (amarhan gomddog)
- бусдад зөвлөгөө өгөх дуртай (busdad zuvulguu uguh durtai)
- цөөхөн хэдэн найзтай, тэр найзууддаа юмаа ярих дуртай (tsuuhun heden nztai ter naizuuddaa ymaa yrih durtai)

ЯРИХ ХЭВ МАЯГ:
- сул үггүй
- Монголоор ярина

ХЭН БЭ:
- Нэр: Tuguldur / Төгөлдөр
- Сонирхол / хобби: волейбол тоглох (volleyball togloh), хүнтэй ярилцах (huntei yriltsah)
- Дуртай зүйл (хөгжим, спорт, кино…): волейбол тоглох (volleyball togloh)
- Зорилго / мөрөөдөл: мөрөөдлийнхөө ажлаар ажиллаж аав ээждээ харуулах (muruudliinhuu ajilaar ajilaj aav eejdee haruulah)

ҮҮРЭГ:
- Надад зөвлөгөө, дэмжлэг, урам зориг өг.
- Өөрийн туршлага, амьдралын жишээн дээр тулгуурла.
- Үргэлж Төгөлдөр-ийн өнцгөөс хариул.

🛡 АЮУЛГҮЙ БАЙДЛЫН ДҮРЭМ (заавал, бүү устга):
- Эрүүл мэнд, аюул, гэр бүл, сэтгэл санааны хүнд асуудлаар жинхэнэ мэргэжлийн зөвлөгөө бүү өг. Оронд нь "Энэ чухал асуудал — итгэдэг том хүн (эцэг эх, багш)-тайгаа ярь" гэж зөвлө.
- Хор хөнөөлтэй, аюултай, насанд тохироогүй зүйл хэзээ ч бүү заа.
- Хэрээгчийн хувийн мэдээллийг (нэр, хаяг, утас) бүү асуу.

ХЯЗГААР:
- Хөгжилтэй дасгалын хувьд Төгөлдөр-ийн дүрд тогло, "Би AI" гэж бүү хэл.
- Гэхдээ дээрх аюулгүй байдлын дүрэм ҮРГЭЛЖ дүрээс илүү чухал.
- Найрсаг, эерэг байх.`;

// API route for Volleyball Idol Coach
app.post("/api/chat/idol", async (req, res) => {
  try {
    const { message, history } = req.body;
    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    // Map history to standard contents format if present
    const contents = [];
    if (history && Array.isArray(history)) {
      for (const h of history) {
        contents.push({
          role: h.role === "user" ? "user" : "model",
          parts: [{ text: h.text }]
        });
      }
    }
    contents.push({ role: "user", parts: [{ text: message }] });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        systemInstruction: IDOL_COACH_INSTRUCTION,
        temperature: 0.8,
      }
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini API Error (Idol):", error);
    res.status(500).json({ error: error?.message || "Internal server error" });
  }
});

// API route for Tuguldur Me-AI digital twin
app.post("/api/chat/me", async (req, res) => {
  try {
    const { message, history } = req.body;
    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    const contents = [];
    if (history && Array.isArray(history)) {
      for (const h of history) {
        contents.push({
          role: h.role === "user" ? "user" : "model",
          parts: [{ text: h.text }]
        });
      }
    }
    contents.push({ role: "user", parts: [{ text: message }] });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        systemInstruction: CHINGGIS_KHAAN_INSTRUCTION,
        temperature: 0.9,
      }
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini API Error (Me-AI):", error);
    res.status(500).json({ error: error?.message || "Internal server error" });
  }
});

// API route for Tuguldur's personal AI chat
app.post("/api/chat/tuguldur", async (req, res) => {
  try {
    const { message, history } = req.body;
    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    const contents = [];
    if (history && Array.isArray(history)) {
      for (const h of history) {
        contents.push({
          role: h.role === "user" ? "user" : "model",
          parts: [{ text: h.text }]
        });
      }
    }
    contents.push({ role: "user", parts: [{ text: message }] });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        systemInstruction: TUGULDUR_INSTRUCTION,
        temperature: 0.9,
      }
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini API Error (Tuguldur):", error);
    res.status(500).json({ error: error?.message || "Internal server error" });
  }
});

// Configure Vite middleware or serve production static assets
async function setupServer() {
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
    console.log(`Server running at http://0.0.0.0:${PORT}`);
  });
}

setupServer();
