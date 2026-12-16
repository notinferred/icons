import { h } from 'preact'
import { Key } from '@notinferred/icons-preact'
import { Keyboard } from '@notinferred/icons-solid'
import { Key as HonoKey } from '@notinferred/icons-hono'
import { loadIcon } from '@notinferred/icons-solid/dynamic'

h(Key, { size: 16, 'aria-label': 'Key' })
Keyboard({ title: 'Keyboard', nonScalingStroke: true })
HonoKey({ class: 'key', size: 16 })
const LazyKey = await loadIcon('key')
LazyKey({ size: 24 })
