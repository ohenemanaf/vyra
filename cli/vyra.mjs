#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  exportArtifact,
  loadVyraConfig,
  runInitWorkspace,
  validateVyraConfig,
  VYRA_VERSION,
} from './core.mjs';

const useColor =
  !process.env.NO_COLOR &&
  Boolean(process.stdout.isTTY || process.env.FORCE_COLOR);

const c = {
  violet: (s) => (useColor ? `\x1b[38;2;101;87;232m${s}\x1b[0m` : s),
  softViolet: (s) => (useColor ? `\x1b[38;2;183;172;255m${s}\x1b[0m` : s),
  green: (s) => (useColor ? `\x1b[38;2;23;134;91m${s}\x1b[0m` : s),
  amber: (s) => (useColor ? `\x1b[38;2;169;104;18m${s}\x1b[0m` : s),
  red: (s) => (useColor ? `\x1b[38;2;195;61;77m${s}\x1b[0m` : s),
  bold: (s) => (useColor ? `\x1b[1m${s}\x1b[0m` : s),
  dim: (s) => (useColor ? `\x1b[2m${s}\x1b[0m` : s),
};

function parseArgs(argv) {
  const positionals = [];
  const flags = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === '-h') {
      flags.help = true;
    } else if (token === '-v') {
      flags.version = true;
    } else if (token.startsWith('--')) {
      const eq = token.indexOf('=');
      if (eq !== -1) {
        flags[token.slice(2, eq)] = token.slice(eq + 1);
      } else {
        const key = token.slice(2);
        const next = argv[i + 1];
        if (next && !next.startsWith('-')) {
          flags[key] = next;
          i += 1;
        } else {
          flags[key] = true;
        }
      }
    } else {
      positionals.push(token);
    }
  }
  return { command: positionals[0] || '', positionals, flags };
}

function printBanner() {
  console.log('');
  console.log(`  ${c.violet('◆')} ${c.bold('VYRA CLI')} ${c.dim(`v${VYRA_VERSION}`)}`);
  console.log(`  ${c.dim('Design. Define. Develop.')}`);
  console.log('');
}

function printHelp() {
  printBanner();
  console.log(`  ${c.bold('Usage:')}`);
  console.log(`    vyra ${c.violet('<command>')} [options]`);
  console.log('');
  console.log(`  ${c.bold('Commands:')}`);
  console.log(`    ${c.violet('init')}      Create a local workspace with vyra.json, tokens, docs & AI bundles`);
  console.log(`    ${c.violet('validate')}  Audit WCAG contrast, missing specs, and architecture proportionality`);
  console.log(`    ${c.violet('export')}    Export spec, claude-md, cursorrules, tasks, or tokens`);
  console.log(`    ${c.violet('preview')}   Inspect project summary in terminal (or launch studio with --studio)`);
  console.log('');
  console.log(`  ${c.bold('Options:')}`);
  console.log(`    --config <path>    Path to vyra.json (defaults to ./vyra.json for validate/export/preview)`);
  console.log(`    --dir <path>       Target directory for init`);
  console.log(`    --name <title>     Project name when creating a starter workspace`);
  console.log(`    --format <type>    spec | claude-md | agents-md | cursorrules | tasks | tokens | taste | playbook-1..3`);
  console.log(`    --out <path>       Write exported content to a file instead of stdout`);
  console.log(`    --force            Overwrite existing files during init`);
  console.log(`    --production       Run strict 18-point production & legal compliance gate (with validate)`);
  console.log(`    --studio           Launch the local VYRA web studio (with preview)`);
  console.log(`    -h, --help         Show this help message`);
  console.log(`    -v, --version      Show version number`);
  console.log('');
  console.log(`  ${c.bold('Examples:')}`);
  console.log(`    ${c.dim('$')} npx vyra init --name "Meridian App"`);
  console.log(`    ${c.dim('$')} npx vyra init --config ./vyra.json --dir ./my-project`);
  console.log(`    ${c.dim('$')} npx vyra validate --config ./vyra.json`);
  console.log(`    ${c.dim('$')} npx vyra validate --config ./vyra.json --production`);
  console.log(`    ${c.dim('$')} npx vyra export --config ./vyra.json --format claude-md --out ./CLAUDE.md`);
  console.log('');
}

function main() {
  const { command, flags } = parseArgs(process.argv.slice(2));

  if (flags.version || command === 'version') {
    console.log(`vyra v${VYRA_VERSION}`);
    return;
  }

  if (flags.help || !command || command === 'help') {
    printHelp();
    return;
  }

  try {
    if (command === 'init') {
      printBanner();
      console.log(`  ${c.dim('Creating your project workspace...')}`);
      console.log('');
      const res = runInitWorkspace({
        configPath: typeof flags.config === 'string' ? flags.config : undefined,
        targetDir: typeof flags.dir === 'string' ? flags.dir : undefined,
        projectName: typeof flags.name === 'string' ? flags.name : undefined,
        force: Boolean(flags.force),
      });

      const has = (f) => res.written.includes(f);
      console.log(`  ${c.green('✓')} Project structure prepared ${c.dim(`(${res.dir})`)}`);
      console.log(`  ${has('SPECIFICATION.md') || has('tokens.css') ? c.green('✓') : c.amber('!')} Design specifications ${has('SPECIFICATION.md') ? 'generated' : 'kept (use --force to overwrite)'}`);
      console.log(`  ${has('CLAUDE.md') || has('.cursorrules') ? c.green('✓') : c.amber('!')} AI instructions ${has('CLAUDE.md') ? 'configured (CLAUDE.md, AGENTS.md, .cursorrules)' : 'kept (use --force to overwrite)'}`);
      console.log(`  ${has('IMPLEMENTATION_TASKS.md') ? c.green('✓') : c.amber('!')} Playbook & references ${has('prompts/01-setup.md') ? 'generated (prompts/01..03, references/TASTE_BRIEF.md)' : 'kept (use --force to overwrite)'}`);
      if (res.skipped.length > 0) {
        console.log(`  ${c.dim(`Skipped existing: ${res.skipped.join(', ')}`)}`);
      }
      console.log('');
      console.log(`  ${c.bold('Your workspace is ready.')}`);
      console.log(`  ${c.violet('cd')} ${res.slug}`);
      console.log(`  ${c.dim('Inspect SPECIFICATION.md, tokens.css, CLAUDE.md, and IMPLEMENTATION_TASKS.md.')}`);
      console.log('');
      return;
    }

    if (command === 'validate') {
      printBanner();
      const cfgPath = typeof flags.config === 'string' ? flags.config : './vyra.json';
      const isProd = Boolean(flags.production);
      const { config, path: resolved } = loadVyraConfig(cfgPath);
      const report = validateVyraConfig(config, { production: isProd });

      console.log(`  ${c.bold('Auditing:')} ${resolved}${isProd ? ` ${c.violet('[PRODUCTION GATE]')}` : ''}`);
      console.log(
        `  ${c.dim(`Contrast: primary ${report.contrast.primaryRatio}:1 · accent ${report.contrast.accentRatio}:1 | ${report.summary.componentCount} components · ${report.summary.entityCount} entities · ${report.summary.endpointCount} endpoints${isProd ? ` | Hardening ${report.summary.productionPassed}/${report.summary.productionTotal}` : ''}`)}`,
      );
      console.log('');

      for (const err of report.errors) {
        console.log(`  ${c.red('✗')} ${c.bold(err.code)}: ${err.message}`);
        console.log(`    ${c.dim(`Fix: ${err.fix}`)}`);
      }
      for (const warn of report.warnings) {
        console.log(`  ${c.amber('!')} ${c.bold(warn.code)}: ${warn.message}`);
        console.log(`    ${c.dim(`Fix: ${warn.fix}`)}`);
      }

      if (report.errors.length === 0 && report.warnings.length === 0) {
        console.log(`  ${c.green('✓')} Configuration is clean and ready for development.`);
      } else if (report.errors.length === 0) {
        console.log('');
        console.log(`  ${c.green('✓')} Validation passed with ${report.warnings.length} warning(s).`);
      } else {
        console.log('');
        console.log(`  ${c.red('✗')} Validation failed with ${report.errors.length} error(s) and ${report.warnings.length} warning(s).`);
        process.exitCode = 1;
      }
      console.log('');
      return;
    }

    if (command === 'export') {
      const cfgPath = typeof flags.config === 'string' ? flags.config : './vyra.json';
      const format = typeof flags.format === 'string' ? flags.format : 'spec';
      const { config } = loadVyraConfig(cfgPath);
      const artifact = exportArtifact(config, format);

      if (typeof flags.out === 'string') {
        const outPath = path.resolve(process.cwd(), flags.out);
        fs.mkdirSync(path.dirname(outPath), { recursive: true });
        fs.writeFileSync(outPath, artifact.content, 'utf8');
        console.log(`${c.green('✓')} Exported ${c.bold(artifact.filename)} -> ${outPath}`);
      } else {
        process.stdout.write(artifact.content);
        if (!artifact.content.endsWith('\n')) process.stdout.write('\n');
      }
      return;
    }

    if (command === 'preview') {
      if (flags.studio) {
        const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
        const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
        printBanner();
        console.log(`  ${c.violet('→')} Launching local VYRA web studio from ${repoRoot}...`);
        const child = spawn(npmCmd, ['run', 'dev'], { cwd: repoRoot, stdio: 'inherit' });
        child.on('exit', (code) => process.exit(code ?? 0));
        return;
      }

      printBanner();
      const cfgPath = typeof flags.config === 'string' ? flags.config : './vyra.json';
      const { config, path: resolved } = loadVyraConfig(cfgPath);
      const report = validateVyraConfig(config);
      const id = config.designIdentity ?? {};
      const arch = config.architectureConfig ?? {};

      console.log(`  ${c.bold(config.name ?? 'Unnamed Project')}`);
      console.log(`  ${c.dim(config.description ?? '')}`);
      console.log('');
      console.log(`  ${c.softViolet('Source')}        ${resolved}`);
      console.log(`  ${c.softViolet('Identity')}      ${id.personalityName ?? 'Custom'} (${id.colorMode ?? 'light'} mode)`);
      console.log(`  ${c.softViolet('Accent')}        ${id.palette?.accent ?? '#6557E8'}`);
      console.log(`  ${c.softViolet('Contrast')}      Primary ${report.contrast.primaryRatio}:1 · Accent ${report.contrast.accentRatio}:1`);
      console.log(`  ${c.softViolet('Architecture')}  ${arch.domainId ?? 'saas'} · ${arch.frontendArchitecture ?? 'feature-based'} · ${arch.backendPattern ?? 'modular-monolith'}`);
      console.log(`  ${c.softViolet('Inventory')}     ${report.summary.componentCount} components · ${report.summary.entityCount} entities · ${report.summary.endpointCount} endpoints`);
      console.log(`  ${c.softViolet('Readiness')}     ${report.summary.readinessScore}%`);
      if (Array.isArray(config.blueprint?.modules) && config.blueprint.modules.length > 0) {
        const bpAccepted = config.blueprint.modules.filter((m) => m && m.accepted !== false).length;
        console.log(`  ${c.softViolet('Blueprint')}     ${bpAccepted}/${config.blueprint.modules.length} modules accepted`);
      }
      if (Array.isArray(config.tasteBrief?.references) && config.tasteBrief.references.length > 0) {
        console.log(`  ${c.softViolet('References')}    ${config.tasteBrief.references.length} saved`);
      }
      console.log(`  ${c.softViolet('Status')}        ${report.errors.length === 0 ? c.green('Ready') : c.red(`${report.errors.length} error(s)`)}`);
      console.log('');
      console.log(`  ${c.dim('Tip: Run `vyra preview --studio` to open the full interactive web workspace.')}`);
      console.log('');
      return;
    }

    console.error(`${c.red('✗')} Unknown command "${command}". Run ${c.violet('vyra --help')} for available commands.`);
    process.exitCode = 1;
  } catch (err) {
    console.error(`${c.red('✗')} ${err instanceof Error ? err.message : String(err)}`);
    process.exitCode = 1;
  }
}

main();
