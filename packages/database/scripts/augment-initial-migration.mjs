import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const root = process.cwd();
const migrationsRoot = join(root, "migrations", "app");
const invariantFile = join(root, "sql", "postgres-invariants.sql");
const migrationDirs = readdirSync(migrationsRoot, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && entry.name.endsWith("_init"))
  .map((entry) => entry.name);

if (migrationDirs.length !== 1) {
  throw new Error(`Expected exactly one initial migration, found ${migrationDirs.length}`);
}

const migrationPath = join(migrationsRoot, migrationDirs[0], "migration.ts");
let source = readFileSync(migrationPath, "utf8");

if (source.includes("stockflow.postgres.invariants")) {
  console.log("STOCKFLOW invariants are already embedded in the initial migration.");
  process.exit(0);
}

const importPattern = /import\s+\{([^}]+)\}\s+from\s+['"]@prisma\/orm-postgres\/migration['"];/;
const importMatch = source.match(importPattern);
if (!importMatch) {
  throw new Error("Could not find Prisma PostgreSQL migration import in generated migration.ts");
}
const imports = importMatch[1].split(",").map((item) => item.trim()).filter(Boolean);
if (!imports.includes("rawSql")) imports.push("rawSql");
source = source.replace(importPattern, `import { ${imports.join(", ")} } from '@prisma/orm-postgres/migration';`);

const sqlSource = readFileSync(invariantFile, "utf8");
const statements = sqlSource
  .split(/^-- statement\s*$/m)
  .map((statement) => statement.trim())
  .filter((statement) => statement.length > 0);

if (statements.length === 0) throw new Error("No PostgreSQL invariant statements found");

const execute = statements.map((sql, index) => ({
  description: `Apply STOCKFLOW invariant ${index + 1}`,
  sql,
}));

const operation = `rawSql({
      id: 'stockflow.postgres.invariants',
      label: 'Add STOCKFLOW PostgreSQL integrity constraints and triggers',
      operationClass: 'additive',
      target: { id: 'postgres' },
      precheck: [],
      execute: ${JSON.stringify(execute, null, 2).replace(/^/gm, "      ")},
      postcheck: [],
    }),`;

const operationsStart = source.indexOf("override get operations()");
const returnStart = source.indexOf("return [", operationsStart);
if (operationsStart < 0 || returnStart < 0) {
  throw new Error("Could not locate generated operations getter");
}
const closeMatch = source.slice(returnStart).match(/\n(\s*)\];\n(\s*)\}/);
if (!closeMatch) throw new Error("Could not locate end of generated operations array");
const closeIndex = returnStart + closeMatch.index;
source = source.slice(0, closeIndex) + `\n    ${operation}` + source.slice(closeIndex);
writeFileSync(migrationPath, source);

const result = spawnSync(process.execPath, [migrationPath], {
  cwd: root,
  stdio: "inherit",
});
if (result.status !== 0) {
  throw new Error(`Prisma migration self-emit failed with exit code ${result.status}`);
}

console.log(`Embedded ${statements.length} reviewed PostgreSQL invariant statements in ${migrationPath}`);
