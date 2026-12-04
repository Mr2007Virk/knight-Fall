import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const root = process.cwd();
console.log("\n=== KIRO v1.0 LOCAL WORKSPACE HARNESS (ZERO-INSTALL) ===");

const gi = fs.existsSync(".gitignore") ? fs.readFileSync(".gitignore", "utf8") : "";
if (gi.split(/\r?\n/).some((l) => l.trim() === ".kiro" || l.trim() === "/.kiro")) {
  throw new Error(".gitignore must NEVER ignore /.kiro for Kiroween judging!");
}
console.log("[PASS] .gitignore check -> /.kiro is tracked for Kiroween judges");

const steering = fs.readdirSync(".kiro/steering").filter((f) => f.endsWith(".md"));
console.log(`[PASS] Steering loaded (${steering.length} files): ${steering.join(", ")}`);

const specDirs = fs.readdirSync(".kiro/specs").filter((d) => fs.statSync(path.join(".kiro/specs", d)).isDirectory());
let doneTasks = 0;
let totalTasks = 0;
for (const dir of specDirs) {
  for (const f of ["requirements.md", "design.md", "tasks.md"]) {
    const p = path.join(".kiro/specs", dir, f);
    if (!fs.existsSync(p)) throw new Error(`Missing spec artifact: ${p}`);
  }
  const tasks = fs.readFileSync(path.join(".kiro/specs", dir, "tasks.md"), "utf8");
  doneTasks += (tasks.match(/- \[x\]/gi) || []).length;
  totalTasks += (tasks.match(/- \[[ x]\]/gi) || []).length;
}
console.log(`[PASS] Specs verified (${specDirs.join(", ")}) -> Tasks completed: ${doneTasks}/${totalTasks}`);

const hookFiles = fs.readdirSync(".kiro/hooks").filter((f) => f.endsWith(".json"));
for (const hf of hookFiles) {
  const parsed = JSON.parse(fs.readFileSync(path.join(".kiro/hooks", hf), "utf8"));
  for (const h of parsed.hooks || []) {
    if (h.action?.type === "command" && h.action?.command) {
      console.log(`[HOOK] Running "${h.name}" -> ${h.action.command}`);
      execSync(h.action.command, { stdio: "inherit" });
    }
  }
}
console.log("=== ALL KIRO STEERING, SPECS & HOOKS PASSED (0 ERRORS) ===\n");