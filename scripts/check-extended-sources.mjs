import { readFileSync, readdirSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import ts from "typescript";

import { collectExtendedSources } from "./generate-extended-sources.mjs";
import { formatExtendedClipboardSource } from "../utils/extended-clipboard-source.mjs";

const root = process.cwd();
const sourceDir = join(root, "public", "sources");
const pasteDir = join(root, "__extended_clipboard_check__");
const families = collectExtendedSources(root);
const actualFilenames = readdirSync(sourceDir).filter((filename) => filename.endsWith(".json")).sort();
const expectedFilenames = [...families.keys()].map((id) => `${id}.json`).sort();

if (actualFilenames.join("\n") !== expectedFilenames.join("\n")) {
  throw new Error("Published source families differ from the catalog. Run npm run sources:extended.");
}

const files = new Map();
for (const [id, { names, payload }] of families) {
  const raw = readFileSync(join(sourceDir, `${id}.json`), "utf8");
  if (raw !== JSON.stringify(payload)) {
    throw new Error(`${id}.json is stale or incomplete. Run npm run sources:extended.`);
  }
  const source = JSON.parse(raw);
  for (const [name, demo] of names) {
    const filename = join(pasteDir, `specimen-${files.size + 1}.tsx`);
    files.set(filename, { name: `${id} / ${name}`, demo, text: formatExtendedClipboardSource(source.preamble, source.entries[name]) });
  }
}

// Each actual clipboard payload gets a separate module outside the catalog,
// as if pasted into a new consumer project with documented dependencies and
// the Victory UI @/ imports. No family or catalog types are injected.
const config = ts.readConfigFile(join(root, "tsconfig.json"), ts.sys.readFile);
if (config.error) throw new Error(ts.flattenDiagnosticMessageText(config.error.messageText, "\n"));
const { options: compilerOptions, errors } = ts.convertCompilerOptionsFromJson(config.config.compilerOptions, root);
if (errors.length) throw new Error(ts.flattenDiagnosticMessageText(errors[0].messageText, "\n"));
const options = { ...compilerOptions, incremental: false, noEmit: true };
const host = ts.createCompilerHost(options);
const readFile = host.readFile.bind(host);
const fileExists = host.fileExists.bind(host);
const directoryExists = host.directoryExists.bind(host);
const getSourceFile = host.getSourceFile.bind(host);

host.readFile = (filename) => files.get(resolve(filename))?.text ?? readFile(filename);
host.fileExists = (filename) => files.has(resolve(filename)) || fileExists(filename);
host.directoryExists = (directory) => resolve(directory) === pasteDir || directoryExists(directory);
host.getSourceFile = (filename, languageVersion, onError, shouldCreateNewSourceFile) => {
  const snippet = files.get(resolve(filename));
  return snippet
    ? ts.createSourceFile(filename, snippet.text, languageVersion, true, ts.ScriptKind.TSX)
    : getSourceFile(filename, languageVersion, onError, shouldCreateNewSourceFile);
};

const program = ts.createProgram([...files.keys()], options, host);
const checker = program.getTypeChecker();
const failures = new Set();
let dependencyErrors = 0;
for (const diagnostic of ts.getPreEmitDiagnostics(program)) {
  const file = diagnostic.file;
  const entry = file && files.get(resolve(file.fileName));
  if (entry) failures.add(entry.name);
  else dependencyErrors++;
  const line = file && diagnostic.start !== undefined
    ? `:${file.getLineAndCharacterOfPosition(diagnostic.start).line + 1}` : "";
  const label = entry?.name ?? (file ? relative(root, file.fileName) : "compiler");
  console.error(`${label}${line}: TS${diagnostic.code}: ${ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n")}`);
}

for (const [filename, entry] of files) {
  const file = program.getSourceFile(filename);
  const module = file && checker.getSymbolAtLocation(file);
  if (!module || !checker.getExportsOfModule(module).some((symbol) => symbol.name === entry.demo)) {
    failures.add(entry.name);
    console.error(`${entry.name}: clipboard TSX must export "${entry.demo}"`);
  }
}

console.log(`Clipboard TSX: ${files.size - failures.size}/${files.size} snippets across ${families.size} families pass${dependencyErrors ? `; ${dependencyErrors} dependency/fixture errors` : ""}.`);
if (failures.size || dependencyErrors) process.exitCode = 1;
