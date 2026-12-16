<script>
  import { paint } from './paint.js'
  let { icon, children, ref = $bindable(), ...options } = $props()
  let drawing = $derived(paint(icon, options))
</script>

<svg {...drawing.attrs} bind:this={ref}>
  {#if drawing.title}<title>{drawing.title}</title>{/if}
  <path {...drawing.path} />
  {#if drawing.accent}<path {...drawing.accent} />{/if}
  {@render children?.()}
</svg>
