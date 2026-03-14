// ═══════════════════════════════════════════════════
//        ☪️  قسم الأدوات الدينية الإسلامية
// ═══════════════════════════════════════════════════

import axios from "axios";
import { reply, react, randomItem } from "../../functions/helpers.js";
import config from "../../config.js";

// ─── الأذكار ──────────────────────────────────────
const athkar = {
  صباح: [
    "اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ",
    "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ",
    "اللَّهُمَّ أَنْتَ رَبِّي لاَ إِلَهَ إِلاَّ أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ",
    "رَضِيتُ بِاللهِ رَبَّاً، وَبِالْإِسْلَامِ دِيناً، وَبِمُحَمَّدٍ ﷺ نَبِيَّاً وَرَسُولاً",
  ],
  مساء: [
    "اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ",
    "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ",
    "اللَّهُمَّ إِنِّي أَمْسَيْتُ أُشْهِدُكَ وَأُشْهِدُ حَمَلَةَ عَرْشِكَ، وَمَلَائِكَتَكَ وَجَمِيعَ خَلْقِكَ",
  ],
  نوم: [
    "بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا",
    "اللَّهُمَّ قِنِي عَذَابَكَ يَوْمَ تَبْعَثُ عِبَادَكَ",
    "سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا أَنْتَ، أَسْتَغْفِرُكَ وَأَتُوبُ إِلَيْكَ",
  ],
};

const duas = [
  { title: "دعاء السفر", text: "اللَّهُمَّ إِنَّا نَسْأَلُكَ فِي سَفَرِنَا هَذَا الْبِرَّ وَالتَّقْوَى، وَمِنَ الْعَمَلِ مَا تَرْضَى" },
  { title: "دعاء الكرب", text: "لَا إِلَهَ إِلَّا اللَّهُ الْعَظِيمُ الْحَلِيمُ، لَا إِلَهَ إِلَّا اللَّهُ رَبُّ الْعَرْشِ الْعَظِيمِ" },
  { title: "دعاء الرزق", text: "اللَّهُمَّ اكْفِنِي بِحَلَالِكَ عَنْ حَرَامِكَ، وَأَغْنِنِي بِفَضْلِكَ عَمَّنْ سِوَاكَ" },
  { title: "دعاء الشفاء", text: "اللَّهُمَّ رَبَّ النَّاسِ أَذْهِبِ البَاسَ، اشْفِهِ وَأَنْتَ الشَّافِي، لَا شِفَاءَ إِلَّا شِفَاؤُكَ" },
];

// ─── ذكر الصباح ───────────────────────────────────
export const morningAthkarCmd = {
  name: "صباح",
  aliases: ["أذكارصباح", "morningazkar"],
  category: "religion",
  description: "أذكار الصباح",

  async execute({ sock, from, msg }) {
    await react(sock, msg, "🌅");
    const azkar = athkar.صباح.join("\n\n─────────────\n\n");
    await reply(sock, from,
      `🌅 *أذكار الصباح*\n\n${azkar}\n\n` +
      `_اللهم اجعل أول نهارنا صلاحاً وأوسطه فلاحاً وآخره نجاحاً_`, msg);
  },
};

// ─── ذكر المساء ───────────────────────────────────
export const eveningAthkarCmd = {
  name: "مساء",
  aliases: ["أذكارمساء", "eveningazkar"],
  category: "religion",
  description: "أذكار المساء",

  async execute({ sock, from, msg }) {
    await react(sock, msg, "🌆");
    const azkar = athkar.مساء.join("\n\n─────────────\n\n");
    await reply(sock, from,
      `🌆 *أذكار المساء*\n\n${azkar}\n\n` +
      `_اللهم أمسينا وأمسى الملك لله_`, msg);
  },
};

// ─── ذكر النوم ────────────────────────────────────
export const sleepAthkarCmd = {
  name: "نوم",
  aliases: ["أذكارنوم", "sleepazkar"],
  category: "religion",
  description: "أذكار النوم",

  async execute({ sock, from, msg }) {
    await react(sock, msg, "🌙");
    const azkar = athkar.نوم.join("\n\n─────────────\n\n");
    await reply(sock, from, `🌙 *أذكار النوم*\n\n${azkar}`, msg);
  },
};

// ─── دعاء عشوائي ─────────────────────────────────
export const duaCmd = {
  name: "دعاء",
  aliases: ["dua"],
  category: "religion",
  description: "دعاء عشوائي من السنة النبوية",

  async execute({ sock, from, msg }) {
    await react(sock, msg, "🤲");
    const dua = randomItem(duas);
    await reply(sock, from, `🤲 *${dua.title}*\n\n${dua.text}`, msg);
  },
};

// ─── آية قرآنية عشوائية ───────────────────────────
export const ayahCmd = {
  name: "آية",
  aliases: ["ayah", "quran", "قرآن"],
  category: "religion",
  description: "آية قرآنية عشوائية",

  async execute({ sock, from, msg, text }) {
    await react(sock, msg, "📖");
    try {
      let url;
      if (text && /^\d+:\d+$/.test(text.trim())) {
        const [surah, ayah] = text.trim().split(":");
        url = `${config.apis.quranApi}/ayah/${surah}:${ayah}/ar.alafasy`;
      } else {
        const random = Math.floor(Math.random() * 6236) + 1;
        url = `${config.apis.quranApi}/ayah/${random}/ar.alafasy`;
      }

      const { data } = await axios.get(url);
      const ayah = data.data;

      await reply(sock, from,
        `📖 *القرآن الكريم*\n\n` +
        `﴿ ${ayah.text} ﴾\n\n` +
        `📍 سورة ${ayah.surah.name} - الآية ${ayah.numberInSurah}\n` +
        `🔊 استخدم .صوت ${ayah.surah.number}:${ayah.numberInSurah} للاستماع`, msg);
    } catch {
      await reply(sock, from, "❌ فشل جلب الآية، حاول مجدداً!", msg);
    }
  },
};

// ─── حديث عشوائي ──────────────────────────────────
const localHadiths = [
  { text: "إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى", narrator: "عمر بن الخطاب", book: "البخاري ومسلم" },
  { text: "الْمُسْلِمُ مَنْ سَلِمَ الْمُسْلِمُونَ مِنْ لِسَانِهِ وَيَدِهِ", narrator: "عبدالله بن عمرو", book: "البخاري" },
  { text: "لَا يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لِأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ", narrator: "أنس بن مالك", book: "البخاري ومسلم" },
  { text: "مَنْ كَانَ يُؤْمِنُ بِاللَّهِ وَالْيَوْمِ الآخِرِ فَلْيَقُلْ خَيْرًا أَوْ لِيَصْمُتْ", narrator: "أبو هريرة", book: "البخاري ومسلم" },
  { text: "الدِّينُ النَّصِيحَةُ", narrator: "تميم الداري", book: "مسلم" },
  { text: "خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ", narrator: "عثمان بن عفان", book: "البخاري" },
];

export const hadithCmd = {
  name: "حديث",
  aliases: ["hadith"],
  category: "religion",
  description: "حديث نبوي شريف عشوائي",

  async execute({ sock, from, msg }) {
    await react(sock, msg, "📿");
    const hadith = randomItem(localHadiths);
    await reply(sock, from,
      `📿 *حديث شريف*\n\n` +
      `❝ ${hadith.text} ❞\n\n` +
      `👤 رواه: ${hadith.narrator}\n` +
      `📚 المصدر: ${hadith.book}`, msg);
  },
};

// ─── مواقيت الصلاة ────────────────────────────────
export const prayerTimesCmd = {
  name: "صلاة",
  aliases: ["prayer", "مواقيت"],
  category: "religion",
  description: "مواقيت الصلاة لأي مدينة",
  usage: ".صلاة [اسم المدينة]",

  async execute({ sock, from, msg, text }) {
    const city = text || "Cairo";
    await react(sock, msg, "🕌");

    try {
      const today = new Date();
      const { data } = await axios.get(
        `${config.apis.prayerTimes}?city=${encodeURIComponent(city)}&country=&method=5&day=${today.getDate()}&month=${today.getMonth() + 1}&year=${today.getFullYear()}`
      );

      const times = data.data.timings;
      const date = data.data.date.readable;

      await reply(sock, from,
        `🕌 *مواقيت الصلاة*\n` +
        `📍 ${city} | 📅 ${date}\n\n` +
        `🌅 الفجر: ${times.Fajr}\n` +
        `🌄 الشروق: ${times.Sunrise}\n` +
        `☀️ الظهر: ${times.Dhuhr}\n` +
        `🌇 العصر: ${times.Asr}\n` +
        `🌆 المغرب: ${times.Maghrib}\n` +
        `🌙 العشاء: ${times.Isha}\n\n` +
        `_اللهم أعنا على ذكرك وشكرك وحسن عبادتك_`, msg);
    } catch {
      await reply(sock, from, "❌ فشل جلب مواقيت الصلاة! تأكد من اسم المدينة.", msg);
    }
  },
};

// ─── رابط إذاعة القرآن ───────────────────────────
export const quranRadioCmd = {
  name: "إذاعة",
  aliases: ["radio", "قرآن"],
  category: "religion",
  description: "رابط إذاعة القرآن الكريم المباشر",

  async execute({ sock, from, msg }) {
    await react(sock, msg, "📻");
    await reply(sock, from,
      `📻 *إذاعة القرآن الكريم*\n\n` +
      `🎙️ إذاعة القرآن الكريم من القاهرة:\n` +
      `https://stream.radiojar.com/8s5u5tpdtwkuv\n\n` +
      `🎙️ إذاعة القرآن الكريم السعودية:\n` +
      `https://qurango.net/radio/tarateel\n\n` +
      `🎙️ إذاعة القرآن الكريم المصرية:\n` +
      `https://media.sd.cloud.gov.eg/audio\n\n` +
      `_{ وَإِذَا قُرِئَ الْقُرْآنُ فَاسْتَمِعُوا لَهُ وَأَنصِتُوا }_`, msg);
  },
};

export default morningAthkarCmd;
