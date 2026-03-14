// ═══════════════════════════════════════════════════
//           🛠️  الدوال المساعدة العامة
// ═══════════════════════════════════════════════════

import config from "../config.js";

// ─── تأخير عشوائي (Anti-Ban) ──────────────────────

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function antiBanDelay() {
  if (!config.antiBan.enabled) return;
  const delay =
    Math.floor(
      Math.random() * (config.antiBan.maxDelay - config.antiBan.minDelay + 1)
    ) + config.antiBan.minDelay;
  await sleep(delay);
}

// ─── استخراج معلومات الرسالة ─────────────────────

export function extractMessageInfo(msg, sock) {
  const from = msg.key.remoteJid;
  const isGroup = from.endsWith("@g.us");
  const sender = isGroup
    ? msg.key.participant || msg.key.remoteJid
    : msg.key.remoteJid;
  const senderNumber = sender.replace(/[^0-9]/g, "");
  const isOwner = senderNumber === config.ownerNumber.replace(/[^0-9]/g, "");

  // استخراج نص الرسالة من كل الأنواع
  const body =
    msg.message?.conversation ||
    msg.message?.extendedTextMessage?.text ||
    msg.message?.imageMessage?.caption ||
    msg.message?.videoMessage?.caption ||
    msg.message?.documentMessage?.caption ||
    msg.message?.buttonsResponseMessage?.selectedButtonId ||
    msg.message?.listResponseMessage?.singleSelectReply?.selectedRowId ||
    "";

  const type = Object.keys(msg.message || {})[0];
  // نقبل البادئتين: . و ,
  const isCmd = body.startsWith(config.prefix) || body.startsWith(",");
  const usedPrefix = body.startsWith(config.prefix) ? config.prefix : ",";
  const command = isCmd
    ? body.slice(usedPrefix.length).trim().split(" ")[0]
    : "";
  const args = isCmd ? body.slice(usedPrefix.length).trim().split(" ").slice(1) : [];
  const text = args.join(" ");
  const quotedMsg = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
  const mentionedJid = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];

  return {
    from,
    sender,
    senderNumber,
    isGroup,
    isOwner,
    body,
    type,
    isCmd,
    command,
    args,
    text,
    quotedMsg,
    mentionedJid,
    msg,
    sock,
  };
}

// ─── إرسال الرسائل ────────────────────────────────

export async function reply(sock, from, text, quoted = null) {
  await antiBanDelay();
  return sock.sendMessage(from, { text }, quoted ? { quoted } : {});
}

export async function react(sock, msg, emoji = "⚡") {
  return sock.sendMessage(msg.key.remoteJid, {
    react: { text: emoji, key: msg.key },
  });
}

export async function sendImage(sock, from, url, caption = "", quoted = null) {
  await antiBanDelay();
  return sock.sendMessage(
    from,
    { image: { url }, caption },
    quoted ? { quoted } : {}
  );
}

export async function sendSticker(sock, from, buffer, quoted = null) {
  await antiBanDelay();
  return sock.sendMessage(
    from,
    { sticker: buffer },
    quoted ? { quoted } : {}
  );
}

export async function sendAudio(sock, from, url, quoted = null) {
  await antiBanDelay();
  return sock.sendMessage(
    from,
    { audio: { url }, mimetype: "audio/mp4", ptt: false },
    quoted ? { quoted } : {}
  );
}

// ─── فحص الصلاحيات ───────────────────────────────

export async function isAdmin(sock, groupId, userId) {
  try {
    const meta = await sock.groupMetadata(groupId);
    const uid1 = userId;
    const uid2 = userId.split("@")[0] + "@s.whatsapp.net";
    return meta.participants.some(
      (p) => (p.id === uid1 || p.id === uid2) &&
              (p.admin === "admin" || p.admin === "superadmin")
    );
  } catch {
    return false;
  }
}

export async function isBotAdmin(sock, groupId) {
  try {
    const meta = await sock.groupMetadata(groupId);
    const rawId = sock.user?.id || "";
    // نجرب صيغتين للـ JID
    const botId1 = rawId.replace(/:.*@/, "@");
    const botId2 = rawId.split(":")[0] + "@s.whatsapp.net";
    return meta.participants.some(
      (p) => (p.id === botId1 || p.id === botId2) &&
              (p.admin === "admin" || p.admin === "superadmin")
    );
  } catch {
    return false;
  }
}

// ─── تنسيق البيانات ───────────────────────────────

export function formatNumber(num) {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

export function formatUptime(seconds) {
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  return `${d}d ${h}h ${m}m ${s}s`;
}

export function getRank(level) {
  if (level < 5) return "🥉 مبتدئ";
  if (level < 10) return "🥈 متوسط";
  if (level < 20) return "🥇 متقدم";
  if (level < 50) return "💎 خبير";
  return "👑 أسطورة";
}

// ─── فحص الروابط ──────────────────────────────────

export function containsLink(text) {
  const urlRegex = /(https?:\/\/[^\s]+)|(www\.[^\s]+)|([^\s]+\.(com|net|org|io|co|me|ly))/gi;
  return urlRegex.test(text);
}

export function extractLinks(text) {
  const urlRegex = /(https?:\/\/[^\s]+)/gi;
  return text.match(urlRegex) || [];
}

// ─── أدوات متنوعة ─────────────────────────────────

export function randomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function shuffleArray(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

export function generateId() {
  return Math.random().toString(36).substr(2, 9).toUpperCase();
}
