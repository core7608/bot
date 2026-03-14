// ═══════════════════════════════════════════════════
//        🛠️  50+ أداة إضافية - الجزء الأول
// ═══════════════════════════════════════════════════

import axios from "axios";
import { reply, react, randomItem, sleep } from "../../functions/helpers.js";

// ─── حاسبة متقدمة ─────────────────────────────────
export const calcCmd = {
  name: "حساب",
  aliases: ["calc", "calculator"],
  category: "tools",
  description: "حاسبة متقدمة تدعم العمليات المعقدة",
  usage: ".حساب [معادلة] مثال: .حساب 25 * 4 + 10",
  async execute({ sock, from, msg, text }) {
    if (!text) return reply(sock, from, "❗ أدخل معادلة!\nمثال: .حساب 25 * 4 + 10 / 2", msg);
    await react(sock, msg, "🔢");
    try {
      // تنظيف المدخلات
      const safe = text
        .replace(/[^0-9+\-*/().%^ ]/g, "")
        .replace(/\^/g, "**");
      if (!safe.trim()) return reply(sock, from, "❌ معادلة غير صالحة!", msg);
      // eslint-disable-next-line no-new-func
      const result = Function(`"use strict"; return (${safe})`)();
      if (!isFinite(result)) return reply(sock, from, "❌ الناتج غير محدد (قسمة على صفر؟)", msg);
      await reply(sock, from,
        `🔢 *الحاسبة*\n\n` +
        `📥 العملية: \`${text}\`\n` +
        `📤 الناتج: *${Number(result.toFixed(10))}*`, msg);
    } catch {
      await reply(sock, from, "❌ معادلة خاطئة!", msg);
    }
  },
};

// ─── تحويل العملات ─────────────────────────────────
export const currencyCmd = {
  name: "عملة",
  aliases: ["currency", "سعر"],
  category: "tools",
  description: "تحويل العملات ومعرفة أسعار الصرف",
  usage: ".عملة [مبلغ] [من] [إلى] مثال: .عملة 100 USD EGP",
  async execute({ sock, from, msg, args }) {
    if (args.length < 3) return reply(sock, from,
      "❗ الاستخدام: .عملة [مبلغ] [من] [إلى]\n📌 مثال: .عملة 100 USD EGP", msg);
    const [amount, from_, to] = [parseFloat(args[0]), args[1].toUpperCase(), args[2].toUpperCase()];
    if (isNaN(amount)) return reply(sock, from, "❌ المبلغ غير صحيح!", msg);
    await react(sock, msg, "💱");
    try {
      const { data } = await axios.get(
        `https://api.exchangerate-api.com/v4/latest/${from_}`,
        { timeout: 8000 }
      );
      const rate = data.rates[to];
      if (!rate) return reply(sock, from, `❌ العملة "${to}" غير موجودة!`, msg);
      const result = (amount * rate).toFixed(4);
      await reply(sock, from,
        `💱 *تحويل العملات*\n\n` +
        `💵 ${amount} ${from_}\n` +
        `🔄 يساوي\n` +
        `💰 *${result} ${to}*\n\n` +
        `📊 سعر الصرف: 1 ${from_} = ${rate.toFixed(4)} ${to}`, msg);
    } catch {
      await reply(sock, from, "❌ فشل جلب أسعار الصرف!", msg);
    }
  },
};

// ─── اختصار روابط ─────────────────────────────────
export const shortenCmd = {
  name: "اختصر",
  aliases: ["shorten", "short"],
  category: "tools",
  description: "اختصار رابط طويل",
  usage: ".اختصر [رابط]",
  async execute({ sock, from, msg, text }) {
    if (!text || !text.startsWith("http")) return reply(sock, from, "❗ أدخل رابطاً صحيحاً!", msg);
    await react(sock, msg, "🔗");
    try {
      const { data } = await axios.get(
        `https://tinyurl.com/api-create.php?url=${encodeURIComponent(text)}`,
        { timeout: 8000 }
      );
      await reply(sock, from,
        `🔗 *اختصار الرابط*\n\n` +
        `📥 الأصلي:\n${text}\n\n` +
        `📤 المختصر:\n*${data}*`, msg);
    } catch {
      await reply(sock, from, "❌ فشل اختصار الرابط!", msg);
    }
  },
};

// ─── توليد كلمة مرور ──────────────────────────────
export const passwordCmd = {
  name: "باسورد",
  aliases: ["password", "كلمةمرور"],
  category: "tools",
  description: "توليد كلمة مرور قوية عشوائية",
  usage: ".باسورد [طول] مثال: .باسورد 16",
  async execute({ sock, from, msg, args }) {
    const len = Math.min(Math.max(parseInt(args[0]) || 12, 6), 64);
    await react(sock, msg, "🔐");
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$%^&*";
    let pwd = "";
    for (let i = 0; i < len; i++) pwd += chars[Math.floor(Math.random() * chars.length)];
    const strength = len < 8 ? "🔴 ضعيفة" : len < 12 ? "🟡 متوسطة" : len < 16 ? "🟢 قوية" : "💪 قوية جداً";
    await reply(sock, from,
      `🔐 *كلمة المرور العشوائية*\n\n` +
      `\`${pwd}\`\n\n` +
      `📏 الطول: ${len} حرف\n` +
      `💪 القوة: ${strength}\n\n` +
      `⚠️ _احفظها في مكان آمن!_`, msg);
  },
};

// ─── ترجمة نص ─────────────────────────────────────
export const translateCmd = {
  name: "ترجمة",
  aliases: ["translate", "ترجم"],
  category: "tools",
  description: "ترجمة النصوص (عربي ↔ إنجليزي)",
  usage: ".ترجمة [نص] أو .ترجمة en [نص]",
  async execute({ sock, from, msg, args, text }) {
    if (!text) return reply(sock, from, "❗ أدخل النص المراد ترجمته!", msg);
    await react(sock, msg, "🌐");
    // تحديد اللغة الهدف
    const knownLangs = ["en","ar","fr","de","es","tr","ru","zh","ja","ko","it"];
    let target = "en", srcText = text;
    if (knownLangs.includes(args[0]?.toLowerCase())) {
      target = args[0].toLowerCase();
      srcText = args.slice(1).join(" ");
    } else if (/[\u0600-\u06FF]/.test(text)) {
      target = "en";
    } else {
      target = "ar";
    }
    try {
      const { data } = await axios.get(
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(srcText)}&langpair=auto|${target}`,
        { timeout: 8000 }
      );
      const translated = data.responseData.translatedText;
      const langNames = { en:"🇬🇧 إنجليزي", ar:"🇸🇦 عربي", fr:"🇫🇷 فرنسي", de:"🇩🇪 ألماني", es:"🇪🇸 إسباني", tr:"🇹🇷 تركي" };
      await reply(sock, from,
        `🌐 *الترجمة*\n\n` +
        `📥 الأصلي:\n${srcText}\n\n` +
        `📤 المترجم (${langNames[target] || target}):\n*${translated}*`, msg);
    } catch {
      await reply(sock, from, "❌ فشل الترجمة!", msg);
    }
  },
};

// ─── باحث ويكيبيديا ───────────────────────────────
export const wikiCmd = {
  name: "ويكي",
  aliases: ["wiki", "wikipedia"],
  category: "tools",
  description: "البحث في ويكيبيديا العربية",
  usage: ".ويكي [موضوع]",
  async execute({ sock, from, msg, text }) {
    if (!text) return reply(sock, from, "❗ أدخل موضوعاً للبحث!", msg);
    await react(sock, msg, "📖");
    try {
      const { data } = await axios.get(
        `https://ar.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(text)}`,
        { timeout: 8000 }
      );
      const summary = data.extract?.slice(0, 600) || "لا يوجد وصف";
      await reply(sock, from,
        `📖 *ويكيبيديا: ${data.title}*\n\n` +
        `${summary}${data.extract?.length > 600 ? "..." : ""}\n\n` +
        `🔗 ${data.content_urls?.mobile?.page || ""}`, msg);
    } catch {
      await reply(sock, from, `❌ لم أجد نتائج لـ "${text}" في ويكيبيديا!`, msg);
    }
  },
};

// ─── مولد QR Code ─────────────────────────────────
export const qrcodeCmd = {
  name: "qr",
  aliases: ["كيوار", "qrcode"],
  category: "tools",
  description: "إنشاء QR Code لأي نص أو رابط",
  usage: ".qr [نص أو رابط]",
  async execute({ sock, from, msg, text }) {
    if (!text) return reply(sock, from, "❗ أدخل نصاً أو رابطاً!", msg);
    await react(sock, msg, "📷");
    const url = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${encodeURIComponent(text)}`;
    await sock.sendMessage(from, {
      image: { url },
      caption: `📷 *QR Code*\n\n📝 النص: ${text.slice(0, 50)}${text.length > 50 ? "..." : ""}`,
    }, { quoted: msg });
  },
};

// ─── فحص سرعة الإنترنت ──────────────────────────
export const speedtestCmd = {
  name: "سرعة",
  aliases: ["speedtest", "internet"],
  category: "tools",
  description: "فحص سرعة الخادم والاتصال",
  async execute({ sock, from, msg }) {
    await react(sock, msg, "⚡");
    const start = Date.now();
    try {
      await axios.get("https://www.google.com", { timeout: 5000 });
      const ping = Date.now() - start;
      const quality = ping < 100 ? "🟢 ممتاز" : ping < 300 ? "🟡 جيد" : ping < 600 ? "🟠 متوسط" : "🔴 بطيء";
      await reply(sock, from,
        `⚡ *فحص الاتصال*\n\n` +
        `📡 زمن الاستجابة: *${ping}ms*\n` +
        `📶 الجودة: ${quality}\n\n` +
        `🖥️ حالة الخادم: ✅ يعمل`, msg);
    } catch {
      await reply(sock, from, "❌ فشل الاتصال بالإنترنت!", msg);
    }
  },
};

// ─── معلومات الهاتف (رقم) ─────────────────────────
export const phoneInfoCmd = {
  name: "رقم",
  aliases: ["phoneinfo", "معلوماتهاتف"],
  category: "tools",
  description: "معلومات عن رقم هاتف",
  usage: ".رقم [رقم دولي] مثال: .رقم +201001234567",
  async execute({ sock, from, msg, text }) {
    if (!text) return reply(sock, from, "❗ أدخل رقم هاتف!\nمثال: .رقم +201001234567", msg);
    const num = text.replace(/\s/g, "");
    await react(sock, msg, "📱");
    const countryCodes = {
      "20": { name: "مصر 🇪🇬", currency: "جنيه", timezone: "UTC+2" },
      "966": { name: "السعودية 🇸🇦", currency: "ريال", timezone: "UTC+3" },
      "971": { name: "الإمارات 🇦🇪", currency: "درهم", timezone: "UTC+4" },
      "962": { name: "الأردن 🇯🇴", currency: "دينار", timezone: "UTC+3" },
      "965": { name: "الكويت 🇰🇼", currency: "دينار", timezone: "UTC+3" },
      "974": { name: "قطر 🇶🇦", currency: "ريال", timezone: "UTC+3" },
      "212": { name: "المغرب 🇲🇦", currency: "درهم", timezone: "UTC+1" },
      "1": { name: "أمريكا/كندا 🇺🇸", currency: "دولار", timezone: "UTC-5" },
      "44": { name: "بريطانيا 🇬🇧", currency: "جنيه", timezone: "UTC+0" },
    };
    const cleanNum = num.replace(/^\+/, "");
    let countryInfo = null;
    for (const [code, info] of Object.entries(countryCodes)) {
      if (cleanNum.startsWith(code)) { countryInfo = { code, ...info }; break; }
    }
    await reply(sock, from,
      `📱 *معلومات الرقم*\n\n` +
      `📞 الرقم: ${num}\n` +
      `🌍 الدولة: ${countryInfo?.name || "غير معروف"}\n` +
      `💰 العملة: ${countryInfo?.currency || "غير معروف"}\n` +
      `⏰ التوقيت: ${countryInfo?.timezone || "غير معروف"}\n` +
      `🔢 كود الدولة: +${countryInfo?.code || "؟"}`, msg);
  },
};

// ─── تشفير Base64 ─────────────────────────────────
export const base64Cmd = {
  name: "base64",
  aliases: ["تشفير", "encode"],
  category: "tools",
  description: "تشفير أو فك تشفير Base64",
  usage: ".base64 تشفير [نص] | .base64 فك [نص]",
  async execute({ sock, from, msg, args }) {
    const mode = args[0];
    const text = args.slice(1).join(" ");
    if (!mode || !text) return reply(sock, from,
      "❗ الاستخدام:\n• .base64 تشفير [نص]\n• .base64 فك [نص مشفر]", msg);
    await react(sock, msg, "🔒");
    try {
      if (mode === "تشفير" || mode === "encode") {
        const encoded = Buffer.from(text).toString("base64");
        await reply(sock, from, `🔒 *Base64 - تشفير*\n\n📥 الأصلي:\n${text}\n\n📤 المشفر:\n\`${encoded}\``, msg);
      } else if (mode === "فك" || mode === "decode") {
        const decoded = Buffer.from(text, "base64").toString("utf-8");
        await reply(sock, from, `🔓 *Base64 - فك تشفير*\n\n📥 المشفر:\n${text}\n\n📤 الأصلي:\n${decoded}`, msg);
      } else {
        await reply(sock, from, "❌ اكتب 'تشفير' أو 'فك'!", msg);
      }
    } catch {
      await reply(sock, from, "❌ فشل التشفير/الفك!", msg);
    }
  },
};

// ─── حاسبة BMI ────────────────────────────────────
export const bmiCmd = {
  name: "bmi",
  aliases: ["وزن", "مؤشركتلة"],
  category: "tools",
  description: "حساب مؤشر كتلة الجسم",
  usage: ".bmi [الطول بالسم] [الوزن بالكغ] مثال: .bmi 175 70",
  async execute({ sock, from, msg, args }) {
    const [height, weight] = [parseFloat(args[0]), parseFloat(args[1])];
    if (!height || !weight || height < 50 || weight < 10)
      return reply(sock, from, "❗ الاستخدام: .bmi [الطول سم] [الوزن كغ]\nمثال: .bmi 175 70", msg);
    await react(sock, msg, "⚖️");
    const bmi = (weight / Math.pow(height / 100, 2)).toFixed(1);
    let status, advice;
    if (bmi < 18.5) { status = "🔵 نقص في الوزن"; advice = "تحتاج لزيادة السعرات الحرارية والبروتين"; }
    else if (bmi < 25) { status = "🟢 وزن طبيعي"; advice = "ممتاز! حافظ على نمط حياتك الصحي"; }
    else if (bmi < 30) { status = "🟡 زيادة في الوزن"; advice = "انصح بممارسة الرياضة وتقليل السعرات"; }
    else { status = "🔴 سمنة"; advice = "يُنصح بمراجعة طبيب متخصص"; }
    await reply(sock, from,
      `⚖️ *مؤشر كتلة الجسم (BMI)*\n\n` +
      `📏 الطول: ${height} سم\n` +
      `⚖️ الوزن: ${weight} كغ\n` +
      `📊 الـ BMI: *${bmi}*\n` +
      `🏷️ التصنيف: ${status}\n\n` +
      `💡 النصيحة: ${advice}`, msg);
  },
};

// ─── عداد تنازلي ──────────────────────────────────
export const countdownCmd = {
  name: "عداد",
  aliases: ["countdown", "timer"],
  category: "tools",
  description: "عداد تنازلي",
  usage: ".عداد [ثواني] مثال: .عداد 10",
  async execute({ sock, from, msg, args }) {
    const secs = Math.min(parseInt(args[0]) || 10, 60);
    if (secs < 1) return reply(sock, from, "❗ أدخل عدداً من 1 إلى 60!", msg);
    await react(sock, msg, "⏱️");
    const sent = await reply(sock, from, `⏱️ العداد: *${secs}* ثانية...`, msg);
    await sleep(secs * 1000);
    await reply(sock, from, `⏰ *انتهى العداد!* (${secs} ثانية)`, msg);
  },
};

// ─── رمي النرد ────────────────────────────────────
export const diceCmd = {
  name: "نرد",
  aliases: ["dice", "roll"],
  category: "tools",
  description: "رمي نرد أو أكثر",
  usage: ".نرد [عدد النرد] مثال: .نرد 2",
  async execute({ sock, from, msg, args }) {
    const count = Math.min(parseInt(args[0]) || 1, 6);
    await react(sock, msg, "🎲");
    const diceFaces = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];
    const rolls = Array.from({ length: count }, () => Math.floor(Math.random() * 6) + 1);
    const faces = rolls.map(r => diceFaces[r - 1]).join(" ");
    const total = rolls.reduce((a, b) => a + b, 0);
    await reply(sock, from,
      `🎲 *رمي النرد*\n\n${faces}\n\n` +
      `${count > 1 ? `🔢 المجموع: *${total}*\n` : ""}` +
      `🎯 النتيجة: *${rolls.join(", ")}*`, msg);
  },
};

// ─── اختيار عشوائي ───────────────────────────────
export const chooseCmd = {
  name: "اختر",
  aliases: ["choose", "random"],
  category: "tools",
  description: "اختيار عشوائي من قائمة",
  usage: ".اختر خيار1 | خيار2 | خيار3",
  async execute({ sock, from, msg, text }) {
    if (!text) return reply(sock, from, "❗ أدخل الخيارات مفصولة بـ |\nمثال: .اختر بيتزا | برجر | شاورما", msg);
    const choices = text.split("|").map(c => c.trim()).filter(Boolean);
    if (choices.length < 2) return reply(sock, from, "❗ أدخل خيارين على الأقل مفصولين بـ |", msg);
    await react(sock, msg, "🎯");
    const chosen = randomItem(choices);
    await reply(sock, from,
      `🎯 *الاختيار العشوائي*\n\n` +
      `📋 الخيارات:\n${choices.map((c, i) => `${i + 1}. ${c}`).join("\n")}\n\n` +
      `✅ الاختيار: *${chosen}*`, msg);
  },
};

// ─── توليد اسم عشوائي ────────────────────────────
export const namegenCmd = {
  name: "اسم",
  aliases: ["namegen", "randomname"],
  category: "tools",
  description: "توليد اسم عشوائي عربي",
  async execute({ sock, from, msg, args }) {
    await react(sock, msg, "👤");
    const maleNames = ["محمد", "أحمد", "علي", "عمر", "خالد", "يوسف", "إبراهيم", "عبدالله", "حسن", "مصطفى", "طارق", "سامي", "كريم", "ماجد", "نادر"];
    const femaleNames = ["فاطمة", "نور", "سارة", "مريم", "هناء", "رنا", "لينا", "دينا", "ياسمين", "منى", "هبة", "رهف", "غدير", "شيماء", "ريم"];
    const lastNames = ["الأحمد", "العمر", "المحمد", "الحسن", "السعيد", "العلي", "القاسم", "الناصر", "الجابر", "الراشد"];
    const gender = args[0] === "انثى" ? "female" : args[0] === "ذكر" ? "male" : Math.random() > 0.5 ? "male" : "female";
    const firstName = randomItem(gender === "male" ? maleNames : femaleNames);
    const lastName = randomItem(lastNames);
    await reply(sock, from,
      `👤 *اسم عشوائي*\n\n` +
      `🏷️ الاسم: *${firstName} ${lastName}*\n` +
      `⚧ الجنس: ${gender === "male" ? "👨 ذكر" : "👩 أنثى"}`, msg);
  },
};

// ─── تحويل الألوان ───────────────────────────────
export const colorCmd = {
  name: "لون",
  aliases: ["color", "hex"],
  category: "tools",
  description: "معلومات عن لون (HEX → RGB)",
  usage: ".لون #FF5733",
  async execute({ sock, from, msg, text }) {
    if (!text) return reply(sock, from, "❗ أدخل كود اللون!\nمثال: .لون #FF5733", msg);
    await react(sock, msg, "🎨");
    const hex = text.replace("#", "").trim();
    if (!/^[0-9A-Fa-f]{6}$/.test(hex))
      return reply(sock, from, "❌ كود HEX غير صحيح! مثال: #FF5733", msg);
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    const brightness = (r * 299 + g * 587 + b * 114) / 1000;
    await reply(sock, from,
      `🎨 *معلومات اللون*\n\n` +
      `🔷 HEX: #${hex.toUpperCase()}\n` +
      `🔴 Red: ${r}\n🟢 Green: ${g}\n🔵 Blue: ${b}\n` +
      `☀️ السطوع: ${Math.round(brightness)}%\n` +
      `👁️ اللون: ${brightness > 125 ? "فاتح" : "داكن"}`, msg);
  },
};

// ─── عمليات النسبة المئوية ────────────────────────
export const percentCmd = {
  name: "نسبة",
  aliases: ["percent", "percentage"],
  category: "tools",
  description: "حساب النسب المئوية",
  usage: ".نسبة [رقم] من [أصل] مثال: .نسبة 25 من 200",
  async execute({ sock, from, msg, args }) {
    if (args.length < 3) return reply(sock, from, "❗ مثال: .نسبة 25 من 200", msg);
    const part = parseFloat(args[0]);
    const total = parseFloat(args[2]);
    if (isNaN(part) || isNaN(total) || total === 0)
      return reply(sock, from, "❌ أرقام غير صحيحة!", msg);
    await react(sock, msg, "📊");
    const pct = ((part / total) * 100).toFixed(2);
    const valueOf = (p) => ((p / 100) * total).toFixed(2);
    await reply(sock, from,
      `📊 *النسبة المئوية*\n\n` +
      `🔢 ${part} من ${total} = *${pct}%*\n\n` +
      `📌 حسابات إضافية:\n` +
      `• 10% من ${total} = ${valueOf(10)}\n` +
      `• 25% من ${total} = ${valueOf(25)}\n` +
      `• 50% من ${total} = ${valueOf(50)}\n` +
      `• 75% من ${total} = ${valueOf(75)}`, msg);
  },
};

// ─── تحويل درجات الحرارة ─────────────────────────
export const tempCmd = {
  name: "حرارة",
  aliases: ["temp", "temperature"],
  category: "tools",
  description: "تحويل درجات الحرارة",
  usage: ".حرارة 100 c أو .حرارة 212 f",
  async execute({ sock, from, msg, args }) {
    const [val, unit] = [parseFloat(args[0]), args[1]?.toLowerCase()];
    if (isNaN(val) || !unit) return reply(sock, from, "❗ مثال: .حرارة 100 c\nالوحدات: c (سيلسيوس) | f (فهرنهايت) | k (كلفن)", msg);
    await react(sock, msg, "🌡️");
    let c, f, k;
    if (unit === "c") { c = val; f = c * 9/5 + 32; k = c + 273.15; }
    else if (unit === "f") { f = val; c = (f - 32) * 5/9; k = c + 273.15; }
    else if (unit === "k") { k = val; c = k - 273.15; f = c * 9/5 + 32; }
    else return reply(sock, from, "❌ وحدة غير صحيحة! استخدم: c أو f أو k", msg);
    await reply(sock, from,
      `🌡️ *تحويل الحرارة*\n\n` +
      `🔵 سيلسيوس: *${c.toFixed(2)}°C*\n` +
      `🔴 فهرنهايت: *${f.toFixed(2)}°F*\n` +
      `🟣 كلفن: *${k.toFixed(2)}K*`, msg);
  },
};

// ─── مولد ألوان ───────────────────────────────────
export const randomColorCmd = {
  name: "لونعشوائي",
  aliases: ["randomcolor", "colorgen"],
  category: "tools",
  description: "توليد لون عشوائي",
  async execute({ sock, from, msg }) {
    await react(sock, msg, "🎨");
    const hex = Math.floor(Math.random() * 0xFFFFFF).toString(16).padStart(6, "0").toUpperCase();
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    const url = `https://singlecolorimage.com/get/${hex}/200x200`;
    await sock.sendMessage(from, {
      image: { url },
      caption: `🎨 *لون عشوائي*\n\n🔷 HEX: #${hex}\n🎭 RGB: ${r}, ${g}, ${b}`,
    }, { quoted: msg });
  },
};

// ─── حساب عمرك ───────────────────────────────────
export const ageCmd = {
  name: "عمري",
  aliases: ["age", "birthday"],
  category: "tools",
  description: "حساب عمرك من تاريخ الميلاد",
  usage: ".عمري 1995-06-15",
  async execute({ sock, from, msg, text }) {
    if (!text) return reply(sock, from, "❗ أدخل تاريخ ميلادك!\nمثال: .عمري 1995-06-15", msg);
    await react(sock, msg, "🎂");
    const birth = new Date(text);
    if (isNaN(birth)) return reply(sock, from, "❌ تاريخ غير صحيح! الصيغة: YYYY-MM-DD", msg);
    const now = new Date();
    if (birth > now) return reply(sock, from, "❌ تاريخ الميلاد في المستقبل!", msg);
    let years = now.getFullYear() - birth.getFullYear();
    let months = now.getMonth() - birth.getMonth();
    let days = now.getDate() - birth.getDate();
    if (days < 0) { months--; days += new Date(now.getFullYear(), now.getMonth(), 0).getDate(); }
    if (months < 0) { years--; months += 12; }
    const totalDays = Math.floor((now - birth) / (1000 * 60 * 60 * 24));
    const nextBirthday = new Date(now.getFullYear(), birth.getMonth(), birth.getDate());
    if (nextBirthday < now) nextBirthday.setFullYear(now.getFullYear() + 1);
    const daysToB = Math.ceil((nextBirthday - now) / (1000 * 60 * 60 * 24));
    await reply(sock, from,
      `🎂 *حساب العمر*\n\n` +
      `📅 تاريخ الميلاد: ${text}\n` +
      `🎯 العمر: *${years} سنة, ${months} شهر, ${days} يوم*\n` +
      `📊 الأيام الإجمالية: ${totalDays.toLocaleString()}\n` +
      `🎁 عيد ميلادك القادم: بعد ${daysToB} يوم`, msg);
  },
};

// ─── تحويل الأرقام للكلمات ────────────────────────
export const num2wordCmd = {
  name: "رقم2كلمة",
  aliases: ["numtoword", "تحويلرقم"],
  category: "tools",
  description: "تحويل الأرقام إلى كلمات عربية",
  usage: ".رقم2كلمة 1234",
  async execute({ sock, from, msg, text }) {
    const n = parseInt(text);
    if (isNaN(n) || n < 0 || n > 999999)
      return reply(sock, from, "❗ أدخل رقماً من 0 إلى 999999!", msg);
    await react(sock, msg, "🔤");
    const ones = ["", "واحد", "اثنان", "ثلاثة", "أربعة", "خمسة", "ستة", "سبعة", "ثمانية", "تسعة",
      "عشرة", "أحد عشر", "اثنا عشر", "ثلاثة عشر", "أربعة عشر", "خمسة عشر",
      "ستة عشر", "سبعة عشر", "ثمانية عشر", "تسعة عشر"];
    const tens = ["", "", "عشرون", "ثلاثون", "أربعون", "خمسون", "ستون", "سبعون", "ثمانون", "تسعون"];
    const hundreds = ["", "مئة", "مئتان", "ثلاثمئة", "أربعمئة", "خمسمئة", "ستمئة", "سبعمئة", "ثمانمئة", "تسعمئة"];
    function convert(num) {
      if (num === 0) return "صفر";
      if (num < 20) return ones[num];
      if (num < 100) return tens[Math.floor(num/10)] + (num%10 ? " و" + ones[num%10] : "");
      if (num < 1000) return hundreds[Math.floor(num/100)] + (num%100 ? " و" + convert(num%100) : "");
      if (num < 1000000) {
        const t = Math.floor(num/1000);
        return (t === 1 ? "ألف" : t === 2 ? "ألفان" : t < 11 ? ones[t] + " آلاف" : convert(t) + " ألف") + (num%1000 ? " و" + convert(num%1000) : "");
      }
    }
    await reply(sock, from, `🔤 *تحويل الأرقام*\n\n🔢 ${n}\n🔤 *${convert(n)}*`, msg);
  },
};

// ─── توليد نكتة ───────────────────────────────────
export const jokeCmd = {
  name: "نكتة",
  aliases: ["joke", "ضحك"],
  category: "tools",
  description: "نكتة عربية عشوائية 😄",
  async execute({ sock, from, msg }) {
    await react(sock, msg, "😂");
    const jokes = [
      "واحد راح الدكتور وقاله: دكتور مش قادر أنام!\nالدكتور: حاول تقرأ كتاب!\nالواحد: جربت.. كتبت 3 كتب ومازلت صاحي! 😂",
      "مدرس في الفصل: مين يعرف يقول جملة فيها ماضي وحاضر ومستقبل؟\nالطالب: كنت جعان وأنا جعان وبكرة هجعان! 😄",
      "واحد دخل مطعم وقال للنادل: عندك أكل سريع؟\nالنادل: إيه إيه\nالواحد: طب جيب لنا منه بطيء عشان أقدر آكله! 😂",
      "واحد صحي الصبح وقاله لأمه: أنا مش رايح المدرسة!\nأمه: ليه؟\nقالها: التلاميذ بيكرهوني والمدرسين بيكرهوني!\nأمه: لأ لازم تروح.. إنت المدير! 😂",
      "سؤال في الامتحان: اكتب جملة فيها فعل مضارع\nالطالب كتب: الجمل يرعى في الصحراء\nالمدرس: هذا فعل مضارع وليس جمل مضارع! 😅",
    ];
    await reply(sock, from, `😂 *نكتة اليوم*\n\n${randomItem(jokes)}`, msg);
  },
};

// ─── توليد اقتباس ─────────────────────────────────
export const quoteCmd = {
  name: "اقتباس",
  aliases: ["quote", "حكمة"],
  category: "tools",
  description: "اقتباس أو حكمة عشوائية",
  async execute({ sock, from, msg }) {
    await react(sock, msg, "💭");
    const quotes = [
      { q: "النجاح ليس نهائياً، والفشل ليس قاتلاً، الشجاعة للاستمرار هي ما يهم.", a: "ونستون تشرشل" },
      { q: "لا تقس نجاحك بما حققته، بل قسه بالعقبات التي تجاوزتها.", a: "بوكر واشنطن" },
      { q: "الحياة هي ما يحدث لك بينما أنت مشغول بصنع خطط أخرى.", a: "جون لينون" },
      { q: "كن التغيير الذي تريد أن تراه في العالم.", a: "غاندي" },
      { q: "السعادة ليست شيئاً جاهزاً، بل تأتي من أفعالك.", a: "دالاي لاما" },
      { q: "لا تنتظر الفرصة المثالية، خذ الفرصة واجعلها مثالية.", a: "مجهول" },
      { q: "الشجرة التي تصمد في العاصفة هي التي لها جذور عميقة.", a: "مثل عربي" },
      { q: "من لا يتقدم يتأخر.", a: "حكمة عربية" },
    ];
    const q = randomItem(quotes);
    await reply(sock, from, `💭 *اقتباس*\n\n❝ ${q.q} ❞\n\n— *${q.a}*`, msg);
  },
};

// ─── صيغة فاتورة ─────────────────────────────────
export const invoiceCmd = {
  name: "فاتورة",
  aliases: ["invoice", "حساب2"],
  category: "tools",
  description: "إنشاء فاتورة بسيطة",
  usage: ".فاتورة [اسم العميل] | [المنتج:السعر] | [المنتج:السعر]",
  async execute({ sock, from, msg, text }) {
    if (!text) return reply(sock, from,
      "❗ مثال:\n.فاتورة أحمد محمد | بيتزا:50 | كولا:15 | سلطة:20", msg);
    await react(sock, msg, "🧾");
    const parts = text.split("|").map(p => p.trim());
    const client = parts[0];
    const items = parts.slice(1).map(item => {
      const [name, price] = item.split(":").map(s => s.trim());
      return { name, price: parseFloat(price) || 0 };
    }).filter(i => i.name);
    const total = items.reduce((sum, i) => sum + i.price, 0);
    const tax = (total * 0.14).toFixed(2);
    const itemsList = items.map((i, idx) => `${idx + 1}. ${i.name}: ${i.price} ج`).join("\n");
    await reply(sock, from,
      `🧾 *فاتورة*\n` +
      `━━━━━━━━━━━━━━━\n` +
      `👤 العميل: ${client}\n` +
      `📅 التاريخ: ${new Date().toLocaleDateString("ar-EG")}\n` +
      `━━━━━━━━━━━━━━━\n` +
      `${itemsList}\n` +
      `━━━━━━━━━━━━━━━\n` +
      `💰 المجموع: ${total} ج\n` +
      `📊 الضريبة (14%): ${tax} ج\n` +
      `💵 الإجمالي: *${(total + parseFloat(tax)).toFixed(2)} ج*`, msg);
  },
};

export default calcCmd;
