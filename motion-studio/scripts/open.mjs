import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PORT = 5188;
const BASE_URL = `http://localhost:${PORT}`;

const targetArg = process.argv[2];

async function isServerAlive() {
  try {
    const res = await fetch(`${BASE_URL}/api/project`);
    return res.ok;
  } catch {
    return false;
  }
}

async function openProject(projectPath) {
  const abs = path.resolve(projectPath);
  const res = await fetch(`${BASE_URL}/api/project/open`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ path: abs, createIfMissing: true }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || `HTTP ${res.status}`);
  }
  console.log(`Opened project in Motion Studio: ${abs}`);
}

if (await isServerAlive()) {
  if (targetArg) {
    await openProject(targetArg);
  }
  console.log(`Motion Studio is running at ${BASE_URL}`);
  process.exit(0);
}

console.log('Starting Motion Studio dev server on port 5188...');
const child = spawn(process.execPath, [path.join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js')], {
  cwd: ROOT,
  detached: true,
  stdio: 'ignore',
});
child.unref();

for (let i = 0; i < 30; i++) {
  await new Promise((r) => setTimeout(r, 500));
  if (await isServerAlive()) {
    if (targetArg) {
      await openProject(targetArg);
    }
    console.log(`Motion Studio is ready at ${BASE_URL}`);
    process.exit(0);
  }
}

console.error('Timed out waiting for Motion Studio server on port 5188.');
process.exit(1);
