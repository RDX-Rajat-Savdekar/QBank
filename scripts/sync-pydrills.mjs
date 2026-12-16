// Export drills from the sibling python-drills repo into public/pydrills.json.
// The json is committed, so CI builds need no Python. Skips quietly if python3 or the repo is missing.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repo = process.env.PYDRILLS_REPO || path.resolve(root, "..", "python-drills");
const dest = path.join(root, "public", "pydrills.json");

if (!fs.existsSync(path.join(repo, "tools", "export.py"))) {
  console.warn(`sync:pydrills: ${repo} not found; keeping existing public/pydrills.json`);
  process.exit(0);
}
if (spawnSync("python3", ["--version"]).status !== 0) {
  console.warn("sync:pydrills: python3 not available; keeping existing public/pydrills.json");
  process.exit(0);
}
// export.py exits non-zero if some drills fail verification (they are skipped); still copy what it wrote.
// Export under Python 3.12 (= Pyodide 0.27) when uv is available, so traces match what the browser runs.
const useUv = spawnSync("uv", ["--version"]).status === 0;
const r = useUv
  ? spawnSync("uv", ["run", "--python", "3.12", "--no-project", "tools/export.py"], { cwd: repo, stdio: "inherit" })
  : spawnSync("python3", ["export.py"], { cwd: path.join(repo, "tools"), stdio: "inherit" });
const out = path.join(repo, "dist", "drills.json");
if (!fs.existsSync(out)) {
  console.error("sync:pydrills: export produced no dist/drills.json");
  process.exit(1);
}
fs.copyFileSync(out, dest);
const d = JSON.parse(fs.readFileSync(dest, "utf8"));
const n = d.sections.reduce((a, s) => a + s.drills.length, 0);
console.log(`sync:pydrills: ${n} drills in ${d.sections.length} sections -> public/pydrills.json` + (r.status ? " (export reported skips)" : ""));
