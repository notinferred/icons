export interface IconData {
  readonly id: string
  readonly pack: 'interface' | 'ui' | 'core' | 'extra' | 'tools'
  readonly d: string
  /** A UI control with an expanded silhouette and transparent counters. */
  readonly solid?: true
  readonly small?: string
  /** Owner-supplied colour of a separate final contour. */
  readonly accent?: string
}

export interface Appearance {
  /** Square size in CSS pixels or a length. Default 24. */
  size?: number | string
  width?: number | string
  height?: number | string
  /** Layout width in pixels for optical sizing. Useful with em or percentage sizes. */
  opticalSize?: number
  color?: string
  /** In 24-unit coordinates. Default 1.6 for controls. */
  strokeWidth?: number | string
  absoluteStrokeWidth?: boolean
  nonScalingStroke?: boolean
  /** Draw all parts of a brand in a single colour. */
  monochrome?: boolean
  title?: string
}
