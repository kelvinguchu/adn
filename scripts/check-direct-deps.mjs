import { builtinModules } from 'node:module'
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import * as ts from 'typescript'

const root = process.cwd()
const pkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'))
const dependencyGroups = [
  pkg.dependencies,
  pkg.devDependencies,
  pkg.optionalDependencies,
  pkg.peerDependencies,
].filter(Boolean)
const declared = new Set(dependencyGroups.flatMap((dependencies) => Object.keys(dependencies)))
const builtins = new Set([...builtinModules, ...builtinModules.map((name) => `node:${name}`)])
const ignoredSpecifiers = new Set(['@payload-config'])
const sourceRoots = ['src', 'scripts']
const extensions = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs'])
const files = []

const walk = (dir) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', '.next', 'dist', 'build'].includes(entry.name)) {
      continue
    }

    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      walk(fullPath)
    } else if (extensions.has(path.extname(entry.name))) {
      files.push(fullPath)
    }
  }
}

for (const dir of sourceRoots) {
  try {
    walk(path.join(root, dir))
  } catch {
    // Optional source roots such as scripts may not exist in every clone.
  }
}

const getPackageName = (specifier) => {
  if (
    !specifier ||
    ignoredSpecifiers.has(specifier) ||
    specifier.startsWith('.') ||
    specifier.startsWith('/') ||
    specifier.startsWith('@/') ||
    specifier.startsWith('http:') ||
    specifier.startsWith('https:')
  ) {
    return null
  }

  if (builtins.has(specifier) || builtins.has(specifier.replace(/^node:/, ''))) {
    return null
  }

  return specifier.startsWith('@')
    ? specifier.split('/').slice(0, 2).join('/')
    : specifier.split('/')[0]
}

const missing = new Map()

const addSpecifier = (file, specifier) => {
  const packageName = getPackageName(specifier)

  if (!packageName || declared.has(packageName)) {
    return
  }

  if (!missing.has(packageName)) {
    missing.set(packageName, [])
  }

  missing.get(packageName).push(`${path.relative(root, file)} imports ${specifier}`)
}

const collectSpecifiers = (file, source) => {
  const sourceFile = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)

  const visit = (node) => {
    if (
      (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
      node.moduleSpecifier &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      addSpecifier(file, node.moduleSpecifier.text)
    }

    if (
      ts.isCallExpression(node) &&
      node.arguments.length > 0 &&
      ts.isStringLiteralLike(node.arguments[0])
    ) {
      if (node.expression.kind === ts.SyntaxKind.ImportKeyword) {
        addSpecifier(file, node.arguments[0].text)
      }

      if (ts.isIdentifier(node.expression) && node.expression.text === 'require') {
        addSpecifier(file, node.arguments[0].text)
      }
    }

    ts.forEachChild(node, visit)
  }

  visit(sourceFile)
}

for (const file of files) {
  const source = readFileSync(file, 'utf8')
  collectSpecifiers(file, source)
}

if (missing.size > 0) {
  console.error('Undeclared direct package imports found.')
  console.error('Add each package to package.json and refresh the lockfile before deploying.\n')

  for (const [packageName, references] of missing) {
    console.error(packageName)
    for (const reference of references.slice(0, 10)) {
      console.error(`  ${reference}`)
    }
    if (references.length > 10) {
      console.error(`  ... ${references.length - 10} more`)
    }
  }

  process.exit(1)
}

console.log('No undeclared direct package imports found.')
