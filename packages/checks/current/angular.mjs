import assert from 'node:assert/strict'
import '@angular/compiler'
import { Component } from '@angular/core'
import { bootstrapApplication } from '@angular/platform-browser'
import { renderApplication, provideServerRendering } from '@angular/platform-server'
import { Icon, Keyboard } from '@notinferred/icons-angular'
import CronRadar from '@notinferred/icons-data/tools/cronradar'
import GitHub from '@notinferred/icons-data/services/github'

import Skiing from '@notinferred/icons-angular/ui/skiing'

class App {
  skiing = Skiing
  drawing = Keyboard
  mark = GitHub
  cron = CronRadar
}
Component({
  selector: 'sample-root',
  standalone: true,
  imports: [Icon],
  template: '<ni-icon [icon]="skiing"/><ni-icon [icon]="drawing" [size]="16" title="Keyboard"/><ni-icon [icon]="mark"/><ni-icon [icon]="cron"/>'
})(App)

const html = await renderApplication(
  context => bootstrapApplication(App, { providers: [provideServerRendering()] }, context),
  { document: '<!DOCTYPE html><html><body><sample-root></sample-root></body></html>', url: '/' }
)
assert.ok(html.includes(Skiing.d))
assert.ok(html.includes(Keyboard.small))
assert.ok(html.includes(GitHub.d))
assert.ok(html.includes(CronRadar.accent))
assert.match(html, /aria-label="Keyboard"/)
assert.match(html, /aria-hidden="true"/)
assert.match(html, /width="16"/)
assert.match(html, /<title>Keyboard<\/title>/)
console.log('Angular server rendering passed')
