import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const repositoryRoot = fileURLToPath(new URL("../../", import.meta.url));

function readRepositoryFile(path: string): string {
  return readFileSync(`${repositoryRoot}${path}`, "utf8");
}

function readShellRunBlocks(workflow: string): string[] {
  const lines = workflow.split(/\r?\n/);
  const blocks: string[] = [];

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (line === undefined) continue;
    const match = line.match(/^(\s*)run:\s*(.*)$/);
    if (!match) continue;

    const indentation = match[1];
    const bodyText = match[2];
    if (indentation === undefined || bodyText === undefined) continue;
    const runIndent = indentation.length;
    const runBody = bodyText.trim();
    if (runBody !== "|") {
      blocks.push(runBody);
      continue;
    }

    const body: string[] = [];
    for (let next = index + 1; next < lines.length; next += 1) {
      const line = lines[next];
      if (line === undefined) break;
      if (line.trim() === "") {
        body.push("");
        continue;
      }

      const contentIndent = line.search(/\S/);
      if (contentIndent <= runIndent) break;
      body.push(line.slice(runIndent + 2));
    }
    blocks.push(body.join("\n"));
  }

  return blocks;
}

describe("Linux verification workflow", () => {
  it("splits complete frozen-candidate verification into explicit required lanes", () => {
    const workflow = readRepositoryFile(".github/workflows/verify.yml");
    const preparation = readRepositoryFile(
      ".github/actions/prepare-verification-lane/action.yml",
    );
    const environmentStart = workflow.indexOf("env:\n");
    const jobsStart = workflow.indexOf("jobs:\n");
    const lanes = [
      "static-unit-build",
      "balances",
      "portrait-smoke",
      "root-browser-pwa",
      "pages-offline",
    ];

    expect(environmentStart).toBeGreaterThanOrEqual(0);
    expect(jobsStart).toBeGreaterThan(environmentStart);
    expect(workflow).not.toMatch(/\n {2}push:/);
    expect(workflow).toContain(
      "workflow_dispatch:\n    inputs:\n      candidate_ref:",
    );
    expect(workflow).toContain(
      "description: Frozen candidate tag or commit SHA; must resolve to GITHUB_SHA",
    );
    const environment = workflow.slice(environmentStart, jobsStart);
    expect(environment).toContain(
      "npm_config_cache: ${{ github.workspace }}/.cache/npm",
    );
    expect(environment).toContain(
      "PLAYWRIGHT_BROWSERS_PATH: ${{ github.workspace }}/.cache/ms-playwright",
    );
    expect(environment).toContain('PLAYWRIGHT_INSTALL_DEPS: "1"');
    expect(environment).toContain(
      "XDG_CACHE_HOME: ${{ github.workspace }}/.cache/xdg",
    );

    for (const lane of lanes) expect(workflow).toContain(`  ${lane}:\n`);
    expect(
      workflow.match(/uses: \.\/\.github\/actions\/prepare-verification-lane/g),
    ).toHaveLength(lanes.length);
    expect(workflow.match(/actions\/checkout@v6/g)).toHaveLength(
      lanes.length + 1,
    );
    expect(
      workflow.match(/ref: \$\{\{ inputs\.candidate_ref \}\}/g),
    ).toHaveLength(lanes.length + 1);
    expect(workflow.match(/actions\/upload-artifact@v7/g)).toHaveLength(
      lanes.length,
    );
    expect(workflow).not.toContain("actions/upload-artifact@v4");
    expect(workflow).toContain("run_logged() {");
    expect(workflow).toContain("npm audit --omit=dev --audit-level=high");
    expect(workflow).toContain("npm run balance");
    expect(workflow).toContain("Early 320px portrait smoke");
    expect(workflow).toContain("npm run test:e2e");
    expect(workflow).toContain("npm run test:e2e:pages");
    expect(workflow).toContain("Verification aggregate");
    expect(workflow).toContain("if: always()");
    expect(workflow).toContain("printf 'candidate_ref=%s\\n'");
    expect(workflow).toContain('actual="$(git rev-parse HEAD)"');
    expect(workflow).toContain('test "$actual" = "$GITHUB_SHA"');
    for (const result of [
      "STATIC_UNIT_BUILD",
      "BALANCES",
      "PORTRAIT_SMOKE",
      "ROOT_BROWSER_PWA",
      "PAGES_OFFLINE",
    ])
      expect(workflow).toContain(`test "$${result}" = success`);
    expect(workflow).not.toMatch(/\$HOME|~\/\.npm|\/home\/runner\/\.npm/);

    expect(preparation).toContain("actions/setup-node@v6");
    expect(preparation).toContain('test "$actual" = "$GITHUB_SHA"');
    expect(preparation).toContain("VERIFICATION_EVIDENCE_DIR");
    expect(preparation).toContain("run: ./scripts/setup");
  });

  it("pins the supported action generations for verification and Pages", () => {
    const verification = readRepositoryFile(".github/workflows/verify.yml");
    const pages = readRepositoryFile(".github/workflows/deploy-pages.yml");

    expect(verification).toContain("actions/upload-artifact@v7");
    expect(verification).toContain("actions/checkout@v6");
    expect(verification).not.toContain("actions/upload-artifact@v4");
    expect(pages).toContain("actions/checkout@v6");
    expect(pages).toContain("actions/setup-node@v6");
    expect(pages).toContain("actions/configure-pages@v6");
    expect(pages).toContain("actions/upload-pages-artifact@v5");
    expect(pages).toContain("actions/deploy-pages@v5");
  });

  it("keeps dispatch input out of shell interpolation and binds it through env", () => {
    const verification = readRepositoryFile(".github/workflows/verify.yml");
    const pages = readRepositoryFile(".github/workflows/deploy-pages.yml");
    const shellBlocks = [
      ...readShellRunBlocks(verification),
      ...readShellRunBlocks(pages),
    ];

    expect(shellBlocks.length).toBeGreaterThan(0);
    for (const shellBlock of shellBlocks)
      expect(shellBlock).not.toMatch(/\$\{\{\s*inputs\./);

    expect(verification).toContain(
      "CANDIDATE_REF: ${{ inputs.candidate_ref }}",
    );
    expect(pages).toContain("CANDIDATE_REF: ${{ inputs.candidate_ref }}");
    expect(verification).toContain(
      `printf 'candidate_ref=%s\\n' "$CANDIDATE_REF"`,
    );
    expect(pages).toContain(`printf 'candidate_ref=%s\\n' "$CANDIDATE_REF"`);
    expect(verification).not.toContain(
      `printf 'candidate_ref=%s\\n' "\${{ inputs.candidate_ref }}"`,
    );
  });

  it("records the exact malicious candidate string as data only", () => {
    const verification = readRepositoryFile(".github/workflows/verify.yml");
    const aggregateShell = readShellRunBlocks(verification).find((block) =>
      block.includes("candidate_ref=%s"),
    );
    const candidateSummaryLine = aggregateShell
      ?.split("\n")
      .find((line) => line.includes("candidate_ref=%s"));
    const malicious = '"; printf WORKFLOW_INJECTION_MARKER; #';
    const temporaryDirectory = mkdtempSync(
      join(tmpdir(), "verify-workflow-injection-"),
    );
    const summaryPath = join(temporaryDirectory, "summary");

    try {
      expect(candidateSummaryLine?.trim()).toBe(
        `printf 'candidate_ref=%s\\n' "$CANDIDATE_REF"`,
      );

      const shellPattern = [
        "set -euo pipefail",
        'CANDIDATE_REF="$1"',
        'GITHUB_STEP_SUMMARY="$2"',
        "{",
        `  ${candidateSummaryLine?.trim()}`,
        '} >> "$GITHUB_STEP_SUMMARY"',
      ].join("\n");
      const stdout = execFileSync(
        "/bin/bash",
        ["-c", shellPattern, "workflow-injection-test", malicious, summaryPath],
        { encoding: "utf8" },
      );

      expect(stdout).toBe("");
      expect(readFileSync(summaryPath, "utf8")).toBe(
        `candidate_ref=${malicious}\n`,
      );
      expect(readFileSync(summaryPath, "utf8")).toContain(
        "WORKFLOW_INJECTION_MARKER",
      );
      expect(
        existsSync(join(temporaryDirectory, "WORKFLOW_INJECTION_MARKER")),
      ).toBe(false);
    } finally {
      rmSync(temporaryDirectory, { recursive: true, force: true });
    }
  });

  it("keeps browser installation optional and repository-local", () => {
    const setup = readRepositoryFile("scripts/setup");
    expect(setup).toContain('export npm_config_cache="$ROOT/.cache/npm"');
    expect(setup).toContain(
      'export PLAYWRIGHT_BROWSERS_PATH="$ROOT/.cache/ms-playwright"',
    );
    expect(setup).toContain('case "${INSTALL_PLAYWRIGHT:-1}" in');
    expect(setup).toContain("npx playwright install --with-deps chromium");
    expect(setup).toContain("npx playwright install chromium");
  });

  it("keeps every local verification check in the canonical command", () => {
    const verification = readRepositoryFile("scripts/verify");
    const rootBrowser = verification.indexOf(
      "run_step root-browser-pwa npm run test:e2e\n",
    );
    const pagesBrowser = verification.indexOf(
      "run_step pages-offline npm run test:e2e:pages\n",
    );

    expect(verification).toContain("set -eu");
    expect(verification).toContain("run_step() {");
    expect(verification).toContain("run_step setup ./scripts/setup");
    expect(verification).toContain("VERIFY_EVIDENCE_DIR");
    expect(verification).toContain(
      "run_step production-audit npm audit --omit=dev --audit-level=high",
    );
    expect(rootBrowser).toBeGreaterThanOrEqual(0);
    expect(pagesBrowser).toBeGreaterThan(rootBrowser);
    expect(
      verification.indexOf("run_step balance npm run balance\n"),
    ).toBeGreaterThan(
      verification.indexOf("run_step unit npm run test:canonical-unit\n"),
    );
  });
});
