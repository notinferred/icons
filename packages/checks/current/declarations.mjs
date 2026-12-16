import assert from 'node:assert/strict'
import ts from 'typescript'

// React Native and the browser DOM provide conflicting ambient globals. Check
// our declarations explicitly in addition to compiling the consumer fixture.
const program = ts.createProgram(['consumer.tsx'], {
  strict: true, noEmit: true, module: ts.ModuleKind.NodeNext,
  target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX
})
const files = program.getSourceFiles().filter(file => /[/\\]@notinferred[/\\]/.test(file.fileName))
assert.ok(files.length > 1000, 'Expected to load package declarations')
const errors = files.flatMap(f => [...program.getSyntacticDiagnostics(f), ...program.getSemanticDiagnostics(f)])
if (errors.length) throw Error(ts.formatDiagnostics(errors, {
  getCanonicalFileName: name => name, getCurrentDirectory: process.cwd, getNewLine: () => '\n'
}))
console.log('Checked ' + files.length + ' declaration files')
