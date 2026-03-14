// ═══════════════════════════════════════════════════
//        🛠️  قسم الأدوات والتحميل والفحص
// ═══════════════════════════════════════════════════

import axios from "axios";
import { reply, react, extractLinks } from "../../functions/helpers.js";
import config from "../../config.js";

// ─── معلومات الـ IP ───────────────────────────────
export const ipCmd = {
  name: "ip",
  aliases: ["ايبي", "فحصip"],
  category: "tools",
  description: "جلب معلومات عن عنوان IP",
  usage: ".ip [عنوان IP]",

  async execute({ sock, from, msg, text }) {
    if (!text) return reply(sock, from, "❗ أدخل عنوان IP! مثال: .ip 8.8.8.8", msg);

    const ip = text.trim();
    if (!/^(\d{1,3}\.){3}\d{1,3}$/.test(ip))
      return reply(sock, from, "❌ عنوان IP غير صحيح!", msg);

    await react(sock, msg, "🔍");
    try {
      const { data } = await axios.get(`${config.apis.ipInfo}/${ip}/json/`);
      await reply(sock, from,
        `🔍 *معلومات IP: ${ip}*\n\n` +
        `🌍 الدولة: ${data.country_name || "غير معروف"} ${data.country || ""}\n` +
        `🏙️ المدينة: ${data.city || "غير معروف"}\n` +
        `🗺️ المنطقة: ${data.region || "غير معروف"}\n` +
        `🏢 مزود الخدمة: ${data.org || "غير معروف"}\n` +
        `⏰ التوقيت: ${data.timezone || "غير معروف"}\n` +
        `📍 الإحداثيات: ${data.latitude || "?"}, ${data.longitude || "?"}`, msg);
    } catch {
      await reply(sock, from, "❌ فشل جلب معلومات IP!", msg);
    }
  },
};

// ─── فحص الروابط ──────────────────────────────────
export const checkLinkCmd = {
  name: "فحص",
  aliases: ["checklink", "scan"],
  category: "tools",
  description: "فحص رابط إنترنت",
  usage: ".فحص [رابط]",

  async execute({ sock, from, msg, text }) {
    const links = extractLinks(text || "");
    if (!links.length) return reply(sock, from, "❗ أدخل رابطاً للفحص!", msg);

    const link = links[0];
    await react(sock, msg, "🔒");

    try {
      // فحص مبدئي عبر الاتصال بالرابط
      const start = Date.now();
      const res = await axios.get(link, {
        timeout: 8000,
        maxRedirects: 5,
        validateStatus: () => true,
      });
      const ping = Date.now() - start;

      const isSuspicious =
        link.includes("bit.ly") || link.includes("tinyurl") ||
        link.includes("t.co") || res.status >= 400;

      await reply(sock, from,
        `🔒 *فحص الرابط:*\n${link}\n\n` +
        `📊 الحالة: ${res.status} ${res.statusText}\n` +
        `⚡ سرعة الاستجابة: ${ping}ms\n` +
        `🔐 HTTPS: ${link.startsWith("https") ? "✅ آمن" : "⚠️ غير مشفر"}\n` +
        `🚨 مشبوه: ${isSuspicious ? "⚠️ قد يكون مشبوهاً" : "✅ يبدو آمناً"}\n\n` +
        `⚠️ _هذا فحص أولي فقط، كن حذراً دائماً_`, msg);
    } catch (err) {
      await reply(sock, from,
        `🔒 *فحص الرابط:*\n${link}\n\n` +
        `❌ الرابط لا يستجيب أو غير موجود!\n` +
        `الخطأ: ${err.message}`, msg);
    }
  },
};

// ─── تحميل تيك توك ───────────────────────────────
export const tiktokCmd = {
  name: "تيك",
  aliases: ["tiktok", "tt"],
  category: "tools",
  description: "تحميل فيديو تيك توك بدون علامة مائية",
  usage: ".تيك [رابط الفيديو]",

  async execute({ sock, from, msg, text }) {
    const links = extractLinks(text || "");
    const link = links.find(l => l.includes("tiktok") || l.includes("vm.tiktok"));
    if (!link) return reply(sock, from, "❗ أدخل رابط تيك توك! مثال: .تيك https://vm.tiktok.com/...", msg);

    await react(sock, msg, "⏳");
    await reply(sock, from, "⏳ جاري تحميل الفيديو...", msg);

    try {
      // نستخدم API مجاني لتحميل تيك توك
      const { data } = await axios.get(
        `https://api.tiklydown.eu.org/api/download/v3?url=${encodeURIComponent(link)}`,
        { timeout: 15000 }
      );

      if (!data.video?.noWatermark)
        throw new Error("لم يتم العثور على رابط التحميل");

      await sock.sendMessage(from, {
        video: { url: data.video.noWatermark },
        caption: `✅ *تيك توك*\n📝 ${data.title || "بدون عنوان"}\n👤 ${data.author?.name || "مجهول"}`,
      }, { quoted: msg });

      await react(sock, msg, "✅");
    } catch (err) {
      await react(sock, msg, "❌");
      await reply(sock, from,
        `❌ فشل تحميل الفيديو!\n` +
        `💡 تأكد أن الرابط صحيح وأن الفيديو عام.\n` +
        `الخطأ: ${err.message}`, msg);
    }
  },
};

// ─── تحميل يوتيوب ─────────────────────────────────
export const youtubeCmd = {
  name: "يوتيوب",
  aliases: ["yt", "youtube"],
  category: "tools",
  description: "تحميل فيديو أو صوت من يوتيوب",
  usage: ".يوتيوب [رابط] أو .يوتيوب صوت [رابط]",

  async execute({ sock, from, msg, args, text }) {
    const isAudio = args[0] === "صوت" || args[0] === "mp3" || args[0] === "audio";
    const rawText = isAudio ? args.slice(1).join(" ") : text;
    const links = extractLinks(rawText);
    const link = links.find(l => l.includes("youtube") || l.includes("youtu.be"));

    if (!link) return reply(sock, from,
      "❗ أدخل رابط يوتيوب!\n" +
      "📹 فيديو: .يوتيوب [رابط]\n" +
      "🎵 صوت: .يوتيوب صوت [رابط]", msg);

    await react(sock, msg, "⏳");
    await reply(sock, from, `⏳ جاري التحميل ${isAudio ? "🎵 صوت" : "📹 فيديو"}...`, msg);

    try {
      if (isAudio) {
        // استخدام API مجاني لتحويل يوتيوب لـ MP3
        const { data } = await axios.get(
          `https://yt-download.org/api/button/mp3?url=${encodeURIComponent(link)}`,
          { timeout: 15000 }
        );
        await reply(sock, from,
          `✅ *تحميل يوتيوب - صوت*\n\n` +
          `🔗 رابط التحميل المباشر:\n${link}\n\n` +
          `💡 استخدم موقع: https://yt1s.com للتحميل المباشر`, msg);
      } else {
        await reply(sock, from,
          `✅ *تحميل يوتيوب - فيديو*\n\n` +
          `🔗 الرابط: ${link}\n\n` +
          `💡 للتحميل استخدم:\n` +
          `• https://yt5s.com\n` +
          `• https://savefrom.net\n` +
          `• https://y2mate.com`, msg);
      }
      await react(sock, msg, "✅");
    } catch (err) {
      await react(sock, msg, "❌");
      await reply(sock, from, `❌ فشل التحميل: ${err.message}`, msg);
    }
  },
};

// ─── تحويل صورة لملصق ────────────────────────────
export const stickerCmd = {
  name: "ملصق",
  aliases: ["sticker", "s"],
  category: "tools",
  description: "تحويل صورة أو GIF إلى ملصق (واتساب)",
  usage: ".ملصق (إرفق صورة أو رد عليها)",

  async execute({ sock, from, msg, quotedMsg }) {
    const imageMsg =
      msg.message?.imageMessage ||
      msg.message?.stickerMessage ||
      quotedMsg?.imageMessage;

    if (!imageMsg)
      return reply(sock, from, "❗ أرسل صورة مع الأمر أو رد على صورة!", msg);

    await react(sock, msg, "🎨");

    try {
      const buffer = await sock.downloadMediaMessage(msg);
      await sock.sendMessage(from, { sticker: buffer }, { quoted: msg });
      await react(sock, msg, "✅");
    } catch (err) {
      await react(sock, msg, "❌");
      await reply(sock, from, `❌ فشل تحويل الصورة: ${err.message}`, msg);
    }
  },
};

// ─── الطقس ───────────────────────────────────────
export const weatherCmd = {
  name: "طقس",
  aliases: ["weather"],
  category: "tools",
  description: "معلومات الطقس لأي مدينة",
  usage: ".طقس [اسم المدينة]",

  async execute({ sock, from, msg, text }) {
    const city = text || "Cairo";
    await react(sock, msg, "🌤️");

    try {
      // Open-Meteo API - مجاني بدون مفتاح
      const geoRes = await axios.get(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=ar`
      );
      const loc = geoRes.data.results?.[0];
      if (!loc) return reply(sock, from, `❌ لم يتم العثور على مدينة "${city}"`, msg);

      const { data } = await axios.get(
        `https://api.open-meteo.com/v1/forecast?latitude=${loc.latitude}&longitude=${loc.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&timezone=auto`
      );

      const c = data.current;
      const weatherCodes = {
        0: "☀️ صافٍ", 1: "🌤️ غائم جزئياً", 2: "⛅ غائم", 3: "☁️ ملبد",
        51: "🌦️ رذاذ خفيف", 61: "🌧️ مطر", 80: "🌦️ زخات مطر",
        95: "⛈️ عواصف رعدية",
      };
      const desc = weatherCodes[c.weather_code] || "🌡️ متقلب";

      await reply(sock, from,
        `🌤️ *الطقس في ${loc.name}*\n\n` +
        `${desc}\n` +
        `🌡️ الحرارة: ${c.temperature_2m}°C\n` +
        `💧 الرطوبة: ${c.relative_humidity_2m}%\n` +
        `💨 الرياح: ${c.wind_speed_10m} km/h\n` +
        `📍 ${loc.country}`, msg);
    } catch (err) {
      await reply(sock, from, `❌ فشل جلب بيانات الطقس: ${err.message}`, msg);
    }
  },
};

// ─── قاموس / معنى كلمة ───────────────────────────
export const dictionaryCmd = {
  name: "معنى",
  aliases: ["dictionary", "dict"],
  category: "tools",
  description: "معنى كلمة إنجليزية",
  usage: ".معنى [كلمة]",

  async execute({ sock, from, msg, text }) {
    if (!text) return reply(sock, from, "❗ أدخل كلمة إنجليزية! مثال: .معنى love", msg);

    await react(sock, msg, "📚");
    try {
      const { data } = await axios.get(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(text.toLowerCase())}`
      );
      const word = data[0];
      const meanings = word.meanings.slice(0, 2).map(m => {
        const defs = m.definitions.slice(0, 2).map((d, i) => `   ${i + 1}. ${d.definition}`).join("\n");
        return `*${m.partOfSpeech}:*\n${defs}`;
      }).join("\n\n");

      await reply(sock, from,
        `📚 *${word.word}*\n` +
        `${word.phonetic ? `🔊 النطق: ${word.phonetic}` : ""}\n\n` +
        `${meanings}`, msg);
    } catch {
      await reply(sock, from, `❌ لم يتم العثور على معنى لـ "${text}"`, msg);
    }
  },
};

export default ipCmd;
