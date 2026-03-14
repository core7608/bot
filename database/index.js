// ═══════════════════════════════════════════════════
//           🗄️  مدير قاعدة البيانات (JSON)
// ═══════════════════════════════════════════════════

import fs from "fs";
import path from "path";

const DB_PATH = "./database";

// تأكد من وجود مجلد قاعدة البيانات
if (!fs.existsSync(DB_PATH)) fs.mkdirSync(DB_PATH, { recursive: true });

/**
 * قراءة ملف JSON من قاعدة البيانات
 */
export function readDB(filename) {
  const filePath = path.join(DB_PATH, `${filename}.json`);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify({}, null, 2));
    return {};
  }
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf-8"));
  } catch {
    return {};
  }
}

/**
 * كتابة بيانات إلى ملف JSON
 */
export function writeDB(filename, data) {
  const filePath = path.join(DB_PATH, `${filename}.json`);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

// ─── نظام النقاط (XP) ───────────────────────────────

export function getXP(userId) {
  const db = readDB("xp");
  return db[userId] || { xp: 0, level: 1, wins: 0, losses: 0 };
}

export function addXP(userId, amount) {
  const db = readDB("xp");
  if (!db[userId]) db[userId] = { xp: 0, level: 1, wins: 0, losses: 0 };
  db[userId].xp += amount;
  // حساب المستوى: كل 100 نقطة = مستوى جديد
  db[userId].level = Math.floor(db[userId].xp / 100) + 1;
  writeDB("xp", db);
  return db[userId];
}

export function addWin(userId) {
  const db = readDB("xp");
  if (!db[userId]) db[userId] = { xp: 0, level: 1, wins: 0, losses: 0 };
  db[userId].wins = (db[userId].wins || 0) + 1;
  writeDB("xp", db);
}

export function addLoss(userId) {
  const db = readDB("xp");
  if (!db[userId]) db[userId] = { xp: 0, level: 1, wins: 0, losses: 0 };
  db[userId].losses = (db[userId].losses || 0) + 1;
  writeDB("xp", db);
}

export function getLeaderboard() {
  const db = readDB("xp");
  return Object.entries(db)
    .map(([id, data]) => ({ id, ...data }))
    .sort((a, b) => b.xp - a.xp)
    .slice(0, 10);
}

// ─── نظام الحظر ───────────────────────────────────

export function isBlacklisted(userId) {
  const db = readDB("blacklist");
  return !!db[userId];
}

export function blacklistUser(userId, reason = "لا يوجد سبب") {
  const db = readDB("blacklist");
  db[userId] = { reason, date: new Date().toISOString() };
  writeDB("blacklist", db);
}

export function unblacklistUser(userId) {
  const db = readDB("blacklist");
  delete db[userId];
  writeDB("blacklist", db);
}

// ─── نظام إعدادات المجموعات ───────────────────────

export function getGroupSettings(groupId) {
  const db = readDB("groups");
  return db[groupId] || { antilink: false, welcome: true, locked: false };
}

export function setGroupSetting(groupId, key, value) {
  const db = readDB("groups");
  if (!db[groupId]) db[groupId] = { antilink: false, welcome: true, locked: false };
  db[groupId][key] = value;
  writeDB("groups", db);
}

// ─── إعدادات المستخدمين ───────────────────────────

export function getUserData(userId) {
  const db = readDB("users");
  return db[userId] || { joined: new Date().toISOString(), commandsUsed: 0 };
}

export function updateUserData(userId, data) {
  const db = readDB("users");
  db[userId] = { ...(db[userId] || {}), ...data };
  writeDB("users", db);
}
