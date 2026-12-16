import { Component, Input, ChangeDetectionStrategy, OnChanges, booleanAttribute } from '@angular/core'
import type { IconData } from './types.js'
import { geometry } from './paint.js'

@Component({
  standalone: true,
  selector: 'ni-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'style': 'display:inline-flex;vertical-align:middle;line-height:0' },
  template: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
    [attr.width]="drawing.width" [attr.height]="drawing.height"
    [attr.fill]="drawing.outline ? 'none' : drawing.color"
    [attr.stroke]="drawing.outline ? drawing.color : null"
    [attr.stroke-width]="drawing.outline ? drawing.strokeWidth : null"
    stroke-linecap="round" stroke-linejoin="round"
    [attr.aria-label]="label || title || null"
    [attr.role]="label || title ? 'img' : null"
    [attr.aria-hidden]="label || title ? null : 'true'">
    @if (title) { <title>{{title}}</title> }
    <path [attr.d]="drawing.path" [attr.vector-effect]="drawing.vectorEffect" />
    @if (drawing.accent; as accent) { <path [attr.d]="accent.d" [attr.fill]="accent.fill" /> }
    <ng-content />
  </svg>`
})
export class Icon implements OnChanges {
  @Input({ required: true }) icon!: IconData
  @Input() size: number | string = 24
  @Input() width?: number | string
  @Input() height?: number | string
  @Input() opticalSize?: number
  @Input() color = 'currentColor'
  @Input() strokeWidth: number | string = 1.6
  @Input({ transform: booleanAttribute }) absoluteStrokeWidth = false
  @Input({ transform: booleanAttribute }) nonScalingStroke = false
  @Input({ transform: booleanAttribute }) monochrome = false
  @Input() label?: string
  @Input() title?: string

  drawing!: ReturnType<typeof geometry>
  ngOnChanges() { this.drawing = geometry(this.icon, this) }
}
