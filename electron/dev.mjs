import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const npxCmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';

let electronProc = null;

const viteProc = spawn(npmCmd, ['run', 'dev', '--', '--host', '127.0.0.1', '--port', '5173'], {
  cwd: rootDir,
  shell: process.platform === 'win32',
  stdio: ['ignore', 'pipe', 'pipe'],
});

function shutdown(code = 0) {
  if (electronProc && !electronProc.killed) electronProc.kill();
  if (viteProc && !viteProc.killed) viteProc.kill();
  process.exit(code);
}

function launchElectron(url) {
  if (electronProc) return;
  electronProc = spawn(npxCmd, ['electron', '.'], {
    cwd: rootDir,
    shell: process.platform === 'win32',
    stdio: 'inherit',
    env: {
      ...process.env,
      VYRA_DEV_URL: url,
    },
  });
  electronProc.on('exit', (code) => shutdown(code ?? 0));
}

viteProc.stdout.on('data', (chunk) => {
  const text = chunk.toString();
  process.stdout.write(text);
  const match = text.match(/Local:\s+(http:\/\/[^\s]+)/i);
  if (match && match[1]) {
    launchElectron(match[1].trim());
  }
});

viteProc.stderr.on('data', (chunk) => {
  process.stderr.write(chunk.toString());
});

viteProc.on('exit', (code) => {
  if (!electronProc) shutdown(code ?? 1);
});

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
