// Hook PostToolUse (Write|Edit): limpia cada archivo que Claude crea o edita.
// Pasos: Prettier, quitar líneas en blanco (solo código) y ESLint --fix.
//
// Códigos de salida:
//   0  todo bien, o el archivo no aplica
//   1  faltan dependencias; se avisa sin bloquear
//   2  quedan problemas; Claude recibe stderr para corregirlos
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
const LINTABLE = /\.[cm]?[jt]sx?$/;
// Markdown y YAML quedan fuera: ahí una línea en blanco tiene significado.
const STRIPPABLE = /\.([cm]?[jt]sx?|css|jsonc?)$/;
const input = JSON.parse(readFileSync(0, "utf8"));
const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
const target = input.tool_response?.filePath ?? input.tool_input?.file_path;
if (!target) process.exit(0);
const file = path.resolve(root, target);
const relative = path.relative(root, file);
if (relative.startsWith("..") || path.isAbsolute(relative) || !existsSync(file)) process.exit(0);
const prettier = path.join(root, "node_modules/prettier/bin/prettier.cjs");
const eslint = path.join(root, "node_modules/eslint/bin/eslint.js");
const typescript = path.join(root, "node_modules/typescript/lib/typescript.js");
if (![prettier, eslint, typescript].every(existsSync)) {
  console.error("Faltan Prettier, ESLint o TypeScript; ejecuta `npm install`.");
  process.exit(1);
}
function run(name, bin, args) {
  const result = spawnSync(process.execPath, [bin, ...args, file], { cwd: root, encoding: "utf8" });
  if (result.status === 0) return null;
  const output = [result.stdout, result.stderr, result.error?.message].filter(Boolean).join("\n");
  return `${name} encontró problemas en ${relative}:\n${output.trim()}`;
}
const format = () => run("Prettier", prettier, ["--write", "--ignore-unknown"]);
// Respeta .prettierignore y .gitignore, igual que el CLI de Prettier.
async function isIgnored() {
  const { getFileInfo } = await import("prettier");
  const ignorePath = [".gitignore", ".prettierignore"].map((name) => path.join(root, name));
  return (await getFileInfo(file, { ignorePath })).ignored;
}
// Rangos de strings y template literals: sus líneas en blanco son contenido, no formato.
async function literalRanges(source) {
  const { default: ts } = await import("typescript");
  const kind = /x$/.test(file) || /\.[cm]?js$/.test(file) ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, false, kind);
  const ranges = [];
  const visit = (node) => {
    if (
      ts.isStringLiteralLike(node) ||
      ts.isTemplateHead(node) ||
      ts.isTemplateMiddleOrTemplateTail(node)
    ) {
      ranges.push([node.getStart(tree), node.end]);
    }
    ts.forEachChild(node, visit);
  };
  visit(tree);
  return ranges;
}
// Devuelve true si el archivo cambió.
async function stripBlankLines() {
  const source = readFileSync(file, "utf8");
  const ranges = LINTABLE.test(file) ? await literalRanges(source) : [];
  const isLiteral = (index) => ranges.some(([start, end]) => index > start && index < end);
  const stripped = source.replace(/^[^\S\r\n]*\r?\n/gm, (line, index) =>
    isLiteral(index) ? line : "",
  );
  if (stripped === source) return false;
  writeFileSync(file, stripped);
  return true;
}
// Si Prettier falla hay un error de sintaxis, y no es seguro tocar las líneas.
let formatProblem = format();
if (!formatProblem && STRIPPABLE.test(file) && !(await isIgnored()) && (await stripBlankLines())) {
  formatProblem = format();
}
const problems = [formatProblem];
if (LINTABLE.test(file)) {
  problems.push(run("ESLint", eslint, ["--fix", "--max-warnings=0", "--no-warn-ignored"]));
}
const report = problems.filter(Boolean).join("\n\n");
if (report) {
  console.error(report);
  process.exit(2);
}
