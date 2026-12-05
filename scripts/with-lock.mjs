#!/usr/bin/env node
// Runs a command while holding a repository-wide lock, so parallel workers
// never run `npm install` at the same time against the shared workspace
// lockfile:
//
//   node scripts/with-lock.mjs npm install three -w sites/kala-sparkling
import { spawnSync } from "node:child_process";
import { mkdirSync, rmSync, statSync } from "node:fs";
import path from "node:path";
import { ROOT } from "./lib/projects.mjs";

const LOCK = path.join(ROOT, ".install.lock");
const STALE_MS = 20 * 60 * 1000;
const command = process.argv.slice(2);
if (!command.length) {
	console.error("Usage: node scripts/with-lock.mjs <command> [args...]");
	process.exit(2);
}

const sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

for (let waited = 0; ; waited += 2000) {
	try {
		mkdirSync(LOCK);
		break;
	} catch {
		const age = Date.now() - statSync(LOCK, { throwIfNoEntry: false })?.mtimeMs;
		if (age > STALE_MS) rmSync(LOCK, { recursive: true, force: true });
		if (waited % 30000 === 0) console.error(`Waiting for another install to finish (${waited / 1000}s)...`);
		sleep(2000);
	}
}

try {
	const result = spawnSync(command[0], command.slice(1), { cwd: ROOT, stdio: "inherit", shell: true });
	process.exitCode = result.status ?? 1;
} finally {
	rmSync(LOCK, { recursive: true, force: true });
}
