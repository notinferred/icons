#!/usr/bin/env node
import { parseArgs } from 'node:util'
import { compileIcons, buildIcons } from './index.js'

const usage = 'icons-build SOURCE [OUTPUT] [--pack interface|ui|core|extra|tools] [--small DIRECTORY] [--solid]'
try {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { pack: { type: 'string' }, small: { type: 'string' }, solid: { type: 'boolean' }, help: { type: 'boolean' } }
  })
  if (values.help) console.log(usage + '\nOmit OUTPUT to check the files without writing any modules.')
  else {
    if (positionals.length < 1 || positionals.length > 2) throw Error(usage)
    const [directory, output] = positionals
    const ids = output ? await buildIcons(directory, output, values) : (await compileIcons(directory, values)).ids
    console.log(output ? 'Built' : 'Checked', ids.length, 'icons')
  }
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
