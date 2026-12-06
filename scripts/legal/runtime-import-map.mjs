#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const configPath = path.join(root, "firebase.json");
const config = JSON.parse(fs.readFileSync(configPath, "utf8"));

function resolveLocalImport(fromFile, specifier) {
  if (!specifier.startsWith(".")) return null;
  const base = path.resolve(path.dirname(fromFile), specifier);
  const candidates = [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    `${base}.js`,
    path.join(base, "index.ts"),
    path.join(base, "index.tsx"),
  ];
  return candidates.find((candidate) => {
    if (!candidate.startsWith(`${root}${path.sep}`)) return false;
    try {
      return fs.statSync(candidate).isFile();
    } catch {
      return false;
    }
  }) ?? null;
}

function importsFrom(source) {
  return [...source.matchAll(/(?:from\s*|import\s*)["']([^"']+)["']/g)]
    .map((match) => match[1]);
}

function candidateServices(sources) {
  const source = sources.join("\n");
  const services = [];
  if (/firebase-admin\/firestore|@google-cloud\/firestore|getFirestore|admin\.firestore/.test(source)) services.push("Firestore");
  if (/firebase-admin\/auth|getAuth|admin\.auth/.test(source)) services.push("Auth");
  if (/firebase-admin\/storage|getStorage|admin\.storage|\.bucket\(/.test(source)) services.push("Storage");
  if (/firebase-admin\/messaging|getMessaging|admin\.messaging/.test(source)) services.push("FCM");
  if (/firebase-functions\/v2\/scheduler|onSchedule\(/.test(source)) services.push("Scheduler");
  if (/@google-cloud\/pubsub|PubSub\(/.test(source)) services.push("Pub/Sub");
  if (/defineSecret\(/.test(source)) services.push("Secret Manager params");
  const googleCloudPackages = [...new Set(
    [...source.matchAll(/@google-cloud\/([a-z0-9-]+)/gi)].map((match) => match[1].toLowerCase()),
  )].sort();
  return { services, googleCloudPackages };
}

const results = config.functions.map(({ codebase, source }) => {
  const sourcePath = path.resolve(root, source);
  const entry = [path.join(sourcePath, "src", "index.ts"), path.join(sourcePath, "index.ts")]
    .find((candidate) => fs.existsSync(candidate));
  if (!entry) return { codebase, reachableModules: 0, candidateServices: [], status: "NO_ENTRY" };

  const visited = new Set();
  const pending = [entry];
  while (pending.length) {
    const file = pending.pop();
    if (visited.has(file)) continue;
    visited.add(file);
    const contents = fs.readFileSync(file, "utf8");
    for (const specifier of importsFrom(contents)) {
      const local = resolveLocalImport(file, specifier);
      if (local && !visited.has(local)) pending.push(local);
    }
  }

  const candidates = candidateServices([...visited].map((file) => fs.readFileSync(file, "utf8")));
  return {
    codebase,
    reachableModules: visited.size,
    candidateServices: candidates.services,
    googleCloudPackages: candidates.googleCloudPackages,
    status: "STATIC_CANDIDATES_ONLY",
  };
});

console.log(JSON.stringify({
  generatedAt: new Date().toISOString(),
  method: "reachable relative imports from each firebase.json Functions entrypoint",
  limitation: "Static overapproximation; not executed-call evidence, permission proof, or a grant recommendation.",
  results,
}, null, 2));
