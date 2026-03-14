import fs from "fs";
import path from "path";
import chalk from "chalk";

const commands = new Map();
const aliases  = new Map();

export async function loadCommands() {
  const categoriesPath = "./commands";
  const categories = fs.readdirSync(categoriesPath)
    .filter(f => fs.statSync(path.join(categoriesPath, f)).isDirectory());

  let totalLoaded = 0;

  for (const category of categories) {
    const categoryPath = path.join(categoriesPath, category);
    const files = fs.readdirSync(categoryPath).filter(f => f.endsWith(".js"));
    console.log(chalk.cyan(`\n  📂 ${category}`));

    for (const file of files) {
      try {
        const filePath = path.resolve(`${categoryPath}/${file}`);
        const module  = await import(`file://${filePath}`);

        for (const [, exported] of Object.entries(module)) {
          if (!exported || typeof exported !== "object") continue;
          if (!exported.name || typeof exported.execute !== "function") continue;
          if (exported.name === "ج2") continue;

          const cmd = { ...exported, category };
          // نحفظ الاسم كما هو (عربي أو إنجليزي) بدون toLowerCase
          commands.set(cmd.name, cmd);
          if (Array.isArray(cmd.aliases)) {
            cmd.aliases.forEach(alias => { if (alias) aliases.set(alias, cmd.name); });
          }
          console.log(chalk.green(`    ✅ .${cmd.name}`));
          totalLoaded++;
        }
      } catch (err) {
        console.log(chalk.red(`    ❌ ${file}: ${err.message}`));
      }
    }
  }

  console.log(chalk.bold.yellow(`\n  🚀 تم تحميل ${totalLoaded} أمر!\n`));
  return commands;
}

// البحث يدعم العربي والإنجليزي والـ aliases
export function getCommand(name) {
  if (!name) return null;
  // بحث مباشر
  if (commands.has(name))          return commands.get(name);
  // بحث في aliases
  if (aliases.has(name))           return commands.get(aliases.get(name));
  // بحث بـ lowercase (للإنجليزية)
  const lower = name.toLowerCase();
  if (commands.has(lower))         return commands.get(lower);
  if (aliases.has(lower))          return commands.get(aliases.get(lower));
  return null;
}

export function getAllCommands()          { return commands; }
export function getCategoryCommands(cat) { return [...commands.values()].filter(c => c.category === cat); }
