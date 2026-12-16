import assert from 'node:assert/strict'
import { renderToString } from 'solid-js/web'
import { Keyboard } from '@notinferred/icons-solid'
import { h } from 'preact'
import { render } from 'preact-render-to-string'
import { Key as PreactKey } from '@notinferred/icons-preact'
import { jsx } from 'hono/jsx'
import { Key as HonoKey } from '@notinferred/icons-hono'

import { Skiing } from '@notinferred/icons-solid/ui'
import { loadIcon } from '@notinferred/icons-solid/ui/dynamic'

assert.equal(Skiing, await loadIcon('skiing'))
assert.match(renderToString(() => Skiing({ size: 20 })), /fill="currentColor"/)
const small = renderToString(() => Keyboard({ size: 16, title: 'Keyboard' }))
const large = renderToString(() => Keyboard({ size: 24 }))
assert.match(small, /aria-label="Keyboard"/)
assert.notEqual(small.match(/ d="(.*?)"/)[1], large.match(/ d="(.*?)"/)[1])
assert.match(render(h(PreactKey, { size: 16 })), /width="16"/)
assert.match(String(jsx(HonoKey, { title: 'Key' })), /aria-label="Key"/)
console.log('Solid 1, Preact 10 and Hono 4 passed')
