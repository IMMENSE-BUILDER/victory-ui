import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";
import { planExtendedCatalog } from "./extended-catalog.mjs";

const printer = ts.createPrinter({ newLine: ts.NewLineKind.LineFeed });
const factory = ts.factory;

function property(object, name) {
  return object.properties.find((item) =>
    item.name && (ts.isIdentifier(item.name) || ts.isStringLiteral(item.name)) && item.name.text === name
  );
}

// Preserve directives and comments, and never reprint a component's body.
// In particular, a line inside a template literal can look like JSX or a brace.
function originalText(node, file) {
  return node.getFullText(file).trim();
}

function topLevelStatement(node, file) {
  if (node.getSourceFile() !== file) return undefined;
  while (node.parent && node.parent !== file) node = node.parent;
  return node.parent === file ? node : undefined;
}

function selectedImport(statement, used, file) {
  const clause = statement.importClause;
  if (!clause) return originalText(statement, file); // side-effect import

  const { namedBindings } = clause;
  if (!clause.name && namedBindings && ts.isNamedImports(namedBindings) && !namedBindings.elements.length) {
    return originalText(statement, file); // import {} can also run a module
  }
  if (!used) return undefined;

  const name = clause.name && used.has(clause) ? clause.name : undefined;
  let bindings;
  if (namedBindings && ts.isNamedImports(namedBindings)) {
    const elements = namedBindings.elements.filter((element) => used.has(element));
    if (elements.length) bindings = factory.updateNamedImports(namedBindings, elements);
  } else if (used.has(namedBindings)) {
    bindings = namedBindings;
  }
  if (!name && !bindings) throw new Error(`${file.fileName}: could not retain a referenced import`);

  const selectedClause = factory.updateImportClause(clause, clause.isTypeOnly, name, bindings);
  const selected = factory.updateImportDeclaration(
    statement, statement.modifiers, selectedClause, statement.moduleSpecifier, statement.attributes,
  );
  return printer.printNode(ts.EmitHint.Unspecified, selected, file).trim();
}

function collectFamily(file, checker, filename) {
  const fail = (problem) => { throw new Error(`${filename}: ${problem}`); };
  const sections = file.statements
    .filter((statement) => ts.isVariableStatement(statement) &&
      statement.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword))
    .flatMap((statement) => [...statement.declarationList.declarations])
    .filter((decl) => ts.isIdentifier(decl.name) && decl.name.text.endsWith("_SECTION"));
  const section = sections[0]?.initializer;
  if (sections.length !== 1 || !section || !ts.isObjectLiteralExpression(section)) {
    fail("expected one exported *_SECTION object");
  }

  const checkLiteralShape = (object) => {
    const keys = new Set();
    for (const item of object.properties) {
      if (!item.name || (!ts.isIdentifier(item.name) && !ts.isStringLiteral(item.name))) {
        fail("catalog objects cannot use spreads or computed keys");
      }
      if (keys.has(item.name.text)) fail(`duplicate catalog key "${item.name.text}"`);
      keys.add(item.name.text);
    }
  };
  checkLiteralShape(section);
  const idNode = property(section, "id")?.initializer;
  const title = property(section, "title")?.initializer;
  const blurb = property(section, "blurb")?.initializer;
  const fileNode = property(section, "file")?.initializer;
  const entriesNode = property(section, "entries")?.initializer;
  if (!idNode || !ts.isStringLiteral(idNode) || !/^[a-z0-9-]+$/.test(idNode.text)) fail("invalid section id");
  if (!title || !ts.isStringLiteral(title) || !title.text.trim() ||
    !blurb || !ts.isStringLiteral(blurb) || !blurb.text.trim()) fail("expected literal family title and description");
  if (!fileNode || !ts.isStringLiteral(fileNode) || fileNode.text !== filename) fail("section file does not match");
  if (!entriesNode || !ts.isArrayLiteralExpression(entriesNode) || !entriesNode.elements.length) {
    fail("expected a non-empty entries array");
  }

  const directives = [];
  for (const statement of file.statements) {
    if (!ts.isExpressionStatement(statement) || !ts.isStringLiteral(statement.expression)) break;
    directives.push(statement);
  }
  // File setup must be represented by imports or declarations, not implicit
  // cross-statement mutations this extractor cannot infer from the demo.
  for (const statement of file.statements) {
    if (directives.includes(statement) || ts.isImportDeclaration(statement) ||
      ts.isImportEqualsDeclaration(statement) || ts.isVariableStatement(statement) ||
      ts.isFunctionDeclaration(statement) || ts.isClassDeclaration(statement) ||
      ts.isTypeAliasDeclaration(statement) || ts.isInterfaceDeclaration(statement) ||
      ts.isEnumDeclaration(statement) || ts.isExportDeclaration(statement)) continue;
    fail(`unsupported top-level syntax: ${ts.SyntaxKind[statement.kind]}`);
  }

  const sectionStatement = topLevelStatement(sections[0], file);
  const names = new Map();
  const demos = new Set();
  const summaries = [];
  const entries = new Map();
  const sourceExports = checker.getExportsOfModule(checker.getSymbolAtLocation(file));

  for (const entry of entriesNode.elements) {
    if (!ts.isObjectLiteralExpression(entry)) fail("each entry must be an object");
    checkLiteralShape(entry);
    const name = property(entry, "name")?.initializer;
    const description = property(entry, "description")?.initializer;
    const demoProperty = property(entry, "Demo");
    const demo = demoProperty && (ts.isShorthandPropertyAssignment(demoProperty)
      ? demoProperty.name
      : demoProperty.initializer);
    if (!name || !ts.isStringLiteral(name) || !name.text.trim() || !demo || !ts.isIdentifier(demo)) {
      fail("each entry needs a literal name and a Demo identifier");
    }
    if (!description || !ts.isStringLiteral(description) || !description.text.trim()) {
      fail(`${name.text}: expected a literal description`);
    }
    if (demos.has(demo.text)) fail(`${name.text}: Demo "${demo.text}" is already registered in this family`);
    demos.add(demo.text);
    if (names.has(name.text)) fail(`duplicate entry "${name.text}"`);
    const exported = sourceExports.find((symbol) => symbol.name === demo.text);
    if (!exported) {
      fail(`${name.text}: Demo "${demo.text}" must be exported by its family`);
    }

    const keep = new Set();
    const pickedImports = new Map();
    const selectDeclaration = (declaration) => {
      const statement = topLevelStatement(declaration, file);
      if (!statement) return;
      if (statement === sectionStatement) fail(`${name.text}: Demo depends on its catalog registration`);
      if (ts.isImportDeclaration(statement)) {
        if (!pickedImports.has(statement)) pickedImports.set(statement, new Set());
        pickedImports.get(statement).add(declaration);
        return;
      }
      if (keep.has(statement)) return;
      keep.add(statement);
      visit(statement);
    };
    // Shorthands have both a property symbol and a value symbol; we need the
    // value. Symbol resolution also avoids mistaking shadowed local names for
    // dependencies and handles JSX tags, type references and calls alike.
    const visit = (node) => {
      if (ts.isIdentifier(node)) {
        const symbol = ts.isShorthandPropertyAssignment(node.parent) && node.parent.name === node
          ? checker.getShorthandAssignmentValueSymbol(node.parent)
          : checker.getSymbolAtLocation(node);
        for (const declaration of symbol?.declarations ?? []) selectDeclaration(declaration);
      }
      ts.forEachChild(node, visit);
    };

    visit(demo);
    if (!keep.size) fail(`${name.text}: Demo "${demo.text}" must be declared in its family`);

    // Keep original statement order (including helpers declared after a demo).
    const body = file.statements.flatMap((statement) => {
      if (ts.isImportDeclaration(statement)) {
        const selected = selectedImport(statement, pickedImports.get(statement), file);
        return selected ? [selected] : [];
      }
      return keep.has(statement) ? [originalText(statement, file)] : [];
    });
    // A local named export list is not itself a dependency of the demo.
    if (exported.flags & ts.SymbolFlags.Alias) body.push(`export { ${demo.text} };`);
    summaries.push({ name: name.text, description: description.text });
    names.set(name.text, demo.text);
    entries.set(name.text, body.join("\n\n"));
  }

  return {
    names,
    exportName: sections[0].name.text,
    metadata: { id: idNode.text, title: title.text, blurb: blurb.text, file: filename, entries: summaries },
    payload: {
      id: idNode.text,
      file: filename,
      preamble: directives.map((statement) => originalText(statement, file)).join("\n"),
      entries: Object.fromEntries(entries),
    },
  };
}

export function collectExtendedSources(root = process.cwd()) {
  const dir = join(root, "components", "extended");
  const filenames = readdirSync(dir).filter((filename) => filename.endsWith(".tsx")).sort();
  // The checker is used for local symbol resolution, not dependency type
  // checking; the separate clipboard test performs a full compiler pass.
  const paths = filenames.map((filename) => join(dir, filename));
  const program = ts.createProgram(paths, {
    jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler, noResolve: true, noLib: true, types: [],
  });
  const checker = program.getTypeChecker();
  const families = new Map();
  for (const [index, sourcePath] of paths.entries()) {
    const file = program.getSourceFile(sourcePath);
    if (!file) throw new Error(`Could not read family: ${sourcePath}`);
    const [diagnostic] = program.getSyntacticDiagnostics(file);
    if (diagnostic) {
      throw new Error(`${filenames[index]}: ${ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n")}`);
    }
    const family = collectFamily(file, checker, filenames[index]);
    if (families.has(family.payload.id)) throw new Error(`Duplicate section id: ${family.payload.id}`);
    families.set(family.payload.id, family);
  }
  if (!families.size) throw new Error("No extended source families found");
  return families;
}

function main() {
  const families = collectExtendedSources();
  const catalog = planExtendedCatalog(families);
  const output = "public/sources";
  mkdirSync(output, { recursive: true });
  const stale = readdirSync(output).filter((file) => file.endsWith(".json") && !families.has(file.slice(0, -5)));
  if (stale.length) throw new Error(`Remove stale source JSON: ${stale.join(", ")}`);

  for (const [filename, content] of catalog.generated) writeFileSync(filename, content, "utf8");

  let bytes = 0;
  for (const [id, family] of families) {
    const json = JSON.stringify(family.payload);
    writeFileSync(join(output, `${id}.json`), json, "utf8");
    bytes += Buffer.byteLength(json);
  }
  console.log(`Generated catalog metadata and ${catalog.count} clipboard sources across ${families.size} families (${(bytes / 1024 ** 2).toFixed(2)} MiB).`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main();
