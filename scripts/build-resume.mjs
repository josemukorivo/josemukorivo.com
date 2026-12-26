// Prints resume/resume.html to the public résumé PDFs with Google Chrome.
// Both names serve the same file, so links already shared keep working.
import { execFile } from "node:child_process";
import { copyFile, mkdtemp, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { promisify } from "node:util";

const CHROME =
  process.env.CHROME_PATH ??
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const NAMES = [
  "joseph-mukorivo-head-of-engineering-resume.pdf",
  "joseph-mukorivo-ai-product-engineer-resume.pdf"
];

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const workspace = await mkdtemp(path.join(tmpdir(), "resume-"));
const printed = path.join(workspace, "resume.pdf");

try {
  await promisify(execFile)(
    CHROME,
    [
      "--headless",
      "--disable-gpu",
      "--no-pdf-header-footer",
      "--virtual-time-budget=10000",
      `--user-data-dir=${path.join(workspace, "profile")}`,
      `--print-to-pdf=${printed}`,
      pathToFileURL(path.join(root, "resume/resume.html")).href
    ],
    { timeout: 40_000 }
  );

  for (const name of NAMES) {
    await copyFile(printed, path.join(root, "public", name));
  }

  console.log(`Résumé written, ${(await stat(printed)).size} bytes.`);
} finally {
  await rm(workspace, { force: true, recursive: true });
}
