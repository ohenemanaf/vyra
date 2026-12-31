import { spawn } from 'node:child_process';
import electronPath from 'electron';

// Strip ELECTRON_RUN_AS_NODE so launching from IDE terminals boots full Electron
const env = { ...process.env };
delete env.ELECTRON_RUN_AS_NODE;

const child = spawn(electronPath, ['.'], {
  env,
  stdio: 'inherit',
});

child.on('exit', (code) => {
  process.exit(code ?? 0);
});
