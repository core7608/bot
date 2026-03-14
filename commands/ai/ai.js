// ═══════════════════════════════════════════════════
//        🤖 أوامر الذكاء الاصطناعي - Gemini 1.5 Flash
// ═══════════════════════════════════════════════════

import { GoogleGenerativeAI } from "@google/generative-ai";
import { reply, react } from "../../functions/helpers.js";
import config from "../../config.js";

const genAI = new GoogleGenerativeAI(config.geminiApiKey);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

// تخزين محادثات للمستخدمين (chat history)
const chatSessions = new Map();

// ─── سؤال الذكاء الاصطناعي ────────────────────────
export const askCmd = {
  name: "سؤال",
  aliases: ["ai", "ask", "جيميني"],
  category: "ai",
  description: "اسأل الذكاء الاصطناعي Gemini أي سؤال",
  usage: ".سؤال [سؤالك هنا]",

  async execute({ sock, from, msg, text, sender }) {
    if (!text) {
      return reply(sock, from,
        `🤖 *الذكاء الاصطناعي Gemini*\n\n` +
        `استخدم: .سؤال [سؤالك]\n` +
        `مثال: .سؤال ما هي عاصمة مصر؟`, msg);
    }

    await react(sock, msg, "🤖");

    try {
      // نظام الـ Chat Session للمحادثة المتواصلة
      if (!chatSessions.has(sender)) {
        chatSessions.set(sender, model.startChat({
          history: [],
          generationConfig: {
            maxOutputTokens: 1000,
            temperature: 0.7,
          },
          systemInstruction: `أنت مساعد ذكي اسمك "بوت برو ⚡". أجب دائماً بالعربية بأسلوب ودي وواضح. كن موجزاً ومفيداً.`,
        }));
      }

      const chat = chatSessions.get(sender);
      const result = await chat.sendMessage(text);
      const response = result.response.text();

      await react(sock, msg, "✅");
      await reply(sock, from,
        `🤖 *Gemini AI:*\n\n${response}\n\n` +
        `💡 _يمكنك الاستمرار في المحادثة!_`, msg);

      // مسح الجلسة بعد 10 دقائق من عدم النشاط
      setTimeout(() => chatSessions.delete(sender), 10 * 60 * 1000);

    } catch (err) {
      await react(sock, msg, "❌");
      await reply(sock, from, `❌ حدث خطأ في الاتصال بـ Gemini: ${err.message}`, msg);
    }
  },
};

// ─── تلخيص النصوص ─────────────────────────────────
export const summarizeCmd = {
  name: "تلخيص",
  aliases: ["summarize", "خلاصة"],
  category: "ai",
  description: "تلخيص نص طويل باستخدام الذكاء الاصطناعي",
  usage: ".تلخيص [النص] أو رد على رسالة",

  async execute({ sock, from, msg, text, quotedMsg }) {
    const targetText = text ||
      quotedMsg?.conversation ||
      quotedMsg?.extendedTextMessage?.text;

    if (!targetText)
      return reply(sock, from, "❗ أرسل النص المراد تلخيصه أو رد على رسالة!", msg);

    if (targetText.length < 100)
      return reply(sock, from, "⚠️ النص قصير جداً للتلخيص!", msg);

    await react(sock, msg, "📝");

    try {
      const prompt = `لخص النص التالي بشكل موجز وواضح باللغة العربية في نقاط:\n\n${targetText}`;
      const result = await model.generateContent(prompt);
      const summary = result.response.text();

      await react(sock, msg, "✅");
      await reply(sock, from,
        `📝 *ملخص النص:*\n\n${summary}`, msg);
    } catch (err) {
      await react(sock, msg, "❌");
      await reply(sock, from, `❌ فشل التلخيص: ${err.message}`, msg);
    }
  },
};

// ─── تحليل الصور بالذكاء الاصطناعي ─────────────
export const analyzeImageCmd = {
  name: "تحليل",
  aliases: ["analyze", "describe"],
  category: "ai",
  description: "تحليل صورة بالذكاء الاصطناعي (رد على صورة)",
  usage: ".تحليل (رد على صورة)",

  async execute({ sock, from, msg, quotedMsg, text }) {
    const imageMsg = msg.message?.imageMessage ||
      (quotedMsg?.imageMessage ? quotedMsg.imageMessage : null);

    if (!imageMsg)
      return reply(sock, from, "❗ رد على صورة لتحليلها!", msg);

    await react(sock, msg, "🔍");

    try {
      const buffer = await sock.downloadMediaMessage(
        imageMsg.imageMessage ? { message: imageMsg } : msg
      );
      const base64 = buffer.toString("base64");
      const question = text || "صف هذه الصورة بالتفصيل باللغة العربية";

      const result = await model.generateContent([
        { inlineData: { data: base64, mimeType: "image/jpeg" } },
        question,
      ]);

      await react(sock, msg, "✅");
      await reply(sock, from,
        `🔍 *تحليل الصورة:*\n\n${result.response.text()}`, msg);
    } catch (err) {
      await react(sock, msg, "❌");
      await reply(sock, from, `❌ فشل التحليل: ${err.message}`, msg);
    }
  },
};

// ─── إعادة ضبط المحادثة ───────────────────────────
export const resetChatCmd = {
  name: "مسح",
  aliases: ["reset", "clear"],
  category: "ai",
  description: "مسح سجل المحادثة مع الذكاء الاصطناعي",

  async execute({ sock, from, msg, sender }) {
    chatSessions.delete(sender);
    await react(sock, msg, "🗑️");
    await reply(sock, from, "✅ تم مسح سجل المحادثة! يمكنك البدء من جديد.", msg);
  },
};

export default askCmd;
