import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const vite = resolve(root, "node_modules/vite/bin/vite.js");
const outputRoot = resolve(root, ".cache/pwa-update");
const stampPath = resolve(outputRoot, ".build-stamp.json");
const deployments = [
  { name: "root-a", base: "/", marker: "pwa-update-a" },
  { name: "root-b", base: "/", marker: "pwa-update-b" },
  { name: "root-c", base: "/", marker: "pwa-update-c" },
  {
    name: "pages-a",
    base: "/goldilocks-engine/",
    marker: "pwa-update-a",
  },
  {
    name: "pages-b",
    base: "/goldilocks-engine/",
    marker: "pwa-update-b",
  },
  {
    name: "pages-c",
    base: "/goldilocks-engine/",
    marker: "pwa-update-c",
  },
];

function sourceFingerprint() {
  const headResult = spawnSync("git", ["rev-parse", "HEAD"], {
    cwd: root,
    encoding: "utf8",
  });
  const statusResult = spawnSync("git", ["status", "--porcelain=v1"], {
    cwd: root,
    encoding: "utf8",
  });
  const diffResult = spawnSync("git", ["diff", "--binary", "HEAD"], {
    cwd: root,
    encoding: "buffer",
  });
  if (
    headResult.status !== 0 ||
    statusResult.status !== 0 ||
    diffResult.status !== 0
  )
    throw new Error("Unable to fingerprint PWA fixture inputs");

  const head = headResult.stdout.trim();
  const status = statusResult.stdout;
  const diff = diffResult.stdout;
  const hash = createHash("sha256");
  hash.update(head);
  hash.update("\0");
  hash.update(status);
  hash.update("\0");
  hash.update(diff);
  // Git tracks source/toolchain files, but the installed runtime also affects
  // Vite output. Include it so a dependency/toolchain swap cannot reuse old
  // bundles just because the lockfile was unchanged.
  hash.update("\0");
  hash.update(process.version);
  hash.update("\0");
  hash.update(
    readFileSync(resolve(root, "node_modules/vite/package.json"), "utf8"),
  );
  return {
    fingerprint: hash.digest("hex"),
    hasUntrackedInputs: status
      .split("\n")
      .some((line) => line.startsWith("??")),
  };
}

const source = sourceFingerprint();
const fingerprint = source.fingerprint;
let cached = null;
try {
  if (existsSync(stampPath))
    cached = JSON.parse(readFileSync(stampPath, "utf8"));
} catch {
  // A truncated stamp is equivalent to a cache miss; rebuild below.
}

function fixtureIsComplete(deployment) {
  const directory = resolve(outputRoot, deployment.name);
  const required = [
    "index.html",
    "sw.js",
    "manifest.webmanifest",
    "icon.svg",
    "asset-manifest.json",
    "build-info.json",
  ];
  if (!required.every((file) => existsSync(resolve(directory, file))))
    return false;

  try {
    const buildInfo = JSON.parse(
      readFileSync(resolve(directory, "build-info.json"), "utf8"),
    );
    const assets = JSON.parse(
      readFileSync(resolve(directory, "asset-manifest.json"), "utf8"),
    );
    if (
      !buildInfo ||
      buildInfo.scope !== deployment.base ||
      typeof buildInfo.version !== "string" ||
      !existsSync(resolve(directory, `sw-${buildInfo.version}.js`)) ||
      buildInfo.cacheName !==
        `goldilocks-shell:${deployment.base}:${buildInfo.version}` ||
      !Array.isArray(assets) ||
      assets.length === 0 ||
      new Set(assets).size !== assets.length
    )
      return false;
    return assets.every((asset) => {
      if (typeof asset !== "string" || !asset.startsWith(deployment.base))
        return false;
      const relativeAsset = asset.slice(deployment.base.length);
      const absoluteAsset = resolve(directory, relativeAsset);
      return (
        relativeAsset.length > 0 &&
        !relativeAsset.includes("..") &&
        absoluteAsset.startsWith(`${directory}/`) &&
        existsSync(absoluteAsset)
      );
    });
  } catch {
    return false;
  }
}

if (
  cached?.fingerprint === fingerprint &&
  !source.hasUntrackedInputs &&
  deployments.every(fixtureIsComplete)
) {
  console.log("PWA update fixtures are current, reusing cached builds.");
  process.exit(0);
}

for (const deployment of deployments) {
  const result = spawnSync(
    process.execPath,
    [
      vite,
      "build",
      "--base",
      deployment.base,
      "--outDir",
      resolve(outputRoot, deployment.name),
    ],
    {
      cwd: root,
      env: {
        ...process.env,
        GOLDILOCKS_BUILD_MARKER: deployment.marker,
      },
      stdio: "inherit",
    },
  );
  if (result.status !== 0)
    throw new Error(`Fixture build failed for ${deployment.name}`);
}

writeFileSync(stampPath, JSON.stringify({ fingerprint }) + "\n");
