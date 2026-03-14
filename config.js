// ═══════════════════════════════════════════════════
//           ⚙️  إعدادات البوت الرئيسية
// ═══════════════════════════════════════════════════

export const config = {
  // 👑 معلومات المطور
  ownerNumber: "201226598765",       // رقم المطور (مع كود مصر)
  ownerName: "المطور",

  // 🤖 إعدادات البوت
  botName: "⚡ Bot Pro ⚡",
  prefix: ".",
  sessionName: "auth_info_baileys",

  // 🔑 مفاتيح API
  geminiApiKey: "AIzaSyCycSTIL1oDfVXg-YnWG0H79QbZSvuTvGI",

  // 🛡️ إعدادات الحماية (Anti-Ban)
  antiBan: {
    enabled: true,
    minDelay: 1000,     // أقل تأخير بالمللي ثانية
    maxDelay: 3000,     // أعلى تأخير بالمللي ثانية
    maxCommandsPerMinute: 20,
  },

  // ⚡ الإيموجي الافتراضي للـ Reaction
  reactionEmoji: "⚡",

  // 🌐 APIs خارجية
  apis: {
    prayerTimes: "https://api.aladhan.com/v1/timingsByCity",
    ipInfo: "https://ipapi.co",
    quranRadio: "https://mp3quran.net/api/v3",
    quranApi: "https://api.alquran.cloud/v1",
    hadithApi: "https://hadith-api.nawafalqari.com/api",
  },

  // 🎮 إعدادات الألعاب
  games: {
    xpPerWin: 10,
    xpPerLoss: 2,
    timeoutSeconds: 30,
  },

  // 📁 مسارات الملفات
  paths: {
    database: "./database",
    commands: "./commands",
    functions: "./functions",
  }
};

export default config;
