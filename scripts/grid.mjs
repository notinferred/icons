// Coordinates describe stroke centrelines. These are drawing aids and must
// never be added to a distributed icon path.
// The small set of general templates stays easy to use on its own.
// Composite controls need their own registered centres and outlines.
export const frames = {
  alarm: ['Alarm dial', '16 × 16', 'M4 13a8 8 0 1 0 16 0a8 8 0 1 0-16 0Z'],
  timer: ['Timer dial', '16 × 16', 'M4 13.5a8 8 0 1 0 16 0 8 8 0 1 0-16 0Z'],
  smallTimer: ['Timer dial', '17.25 × 17.25', 'M3.375 13.5a8.625 8.625 0 1 0 17.25 0 8.625 8.625 0 1 0-17.25 0Z'],
  rack: ['Two trays', '18 × 7.75 each',
    'M5 2.25h14q2 0 2 2v3.75q0 2-2 2H5q-2 0-2-2v-3.75q0-2 2-2Z' +
    'M5 14h14q2 0 2 2v3.75q0 2-2 2H5q-2 0-2-2v-3.75q0-2 2-2Z'],
  clockState: ['Clock rim', '18 × 18', 'M20.5 9a9 9 0 1 0-6.5 11.8'],
  gauge: ['Gauge arc', '20 × 16', 'M4 19a10 10 0 1 1 16 0Z']
}
export const keylines = {
  circle: ['Circle', '19 × 19', 'M2.5 12a9.5 9.5 0 1 0 19 0a9.5 9.5 0 1 0-19 0Z'],
  square: ['Square', '18 × 18', 'M6 3h12q3 0 3 3v12q0 3-3 3h-12q-3 0-3-3v-12q0-3 3-3Z'],
  wide: ['Landscape', '19 × 16', 'M5 4h14q2.5 0 2.5 2.5v11q0 2.5-2.5 2.5h-14q-2.5 0-2.5-2.5v-11q0-2.5 2.5-2.5Z'],
  tall: ['Portrait', '16 × 19', 'M6.5 2.5h11q2.5 0 2.5 2.5v14q0 2.5-2.5 2.5h-11q-2.5 0-2.5-2.5v-14q0-2.5 2.5-2.5Z'],
  page: ['Page', '15 × 19', 'M13.5 2.5h-7q-2 0-2 2v15q0 2 2 2h11q2 0 2-2V8.5ZM13.5 2.5v5q0 1 1 1h5'],
  diagonal: ['Diagonal', '45°', 'M3 3 21 21M3 21 21 3'],
  compact: ['Inset', '13 × 13', 'M5.5 5.5h13v13h-13Z'],
  axis: ['Axes', '12, 12', 'M3 12h18M12 3v18']
}

const lattice = major => Array.from({ length: 25 }, (_, n) =>
  (n % 4 === 0) === major ? 'M' + n + ' 0v24M0 ' + n + 'h24' : '').join('')

export const guides = {
  units: lattice(false),
  fourths: lattice(true),
  margin: 'M1 1h22v22H1Z',
  centre: 'M12 0v24M0 12h24'
}

export function template() {
  function layer(name, path, colour, width, opacity) {
    return '  <g id="' + name + '" stroke="' + colour + '" stroke-width="' + width +
      '" opacity="' + opacity + '"><path d="' + path + '"/></g>\n'
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 24 24" fill="none">\n' +
    '  <title>keypaste interface grid · 24 units</title>\n' +
    layer('units', guides.units, '#8492A6', 0.03, 0.42) +
    layer('fourths', guides.fourths, '#8492A6', 0.055, 0.7) +
    layer('margin', guides.margin, '#FFB639', 0.08, 1) +
    layer('centre', guides.centre, '#4B93FF', 0.08, 1) +
    Object.entries(keylines).filter(([id]) => id !== 'axis').map(([id, [, , d]], i) =>
      layer(id, d, i % 2 ? '#B2A4FE' : '#4B93FF', 0.08, 0.9)).join('') +
    '  <g id="drawing" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>\n</svg>\n'
}

// The article uses exactly the same geometry as the interactive inspector.
export function specimens() {
  return '<figure class="frames">' + Object.entries(keylines).map(([id, [name, size, d]]) =>
    '<div><svg aria-hidden="true" viewBox="0 0 24 24" fill="none">' +
    '<path d="' + guides.units + '"/><path d="' + guides.fourths + '"/>' +
    '<path d="' + guides.centre + '"/><path d="' + guides.margin + '"/>' +
    '<path d="' + d + '"/></svg><b>' + name + '</b><small>' + size + '</small></div>').join('') + '</figure>'
}

// Diagram annotations share the scale and the actual 1.6-unit pen.
export function constructionFigure(section) {
  const gap = [
    ['Parallel', '2 units of air', 'M3 10.2H21M3 13.8H21', 'M12 11v2M11.55 11h.9M11.55 13h.9'],
    ['Diagonal', '2.5 units of air', 'M3.55 17.55l14-14M6.45 20.45l14-14', 'M11.116 11.116l1.768 1.768M10.8 11.432l.632-.632M12.568 13.2l.632-.632'],
    ['Round caps', '3.6 between tips', 'M3 12h7.2M13.8 12H21', 'M11 12h2M11 11.55v.9M13 11.55v.9']
  ]
  const corners = [
    ['Large turn', '3 units', 'M4 20V7q0-3 3-3h13', 'M4 7V4h3M4 7h3V4'],
    ['Medium turn', '2.5 units', 'M4 20V6.5q0-2.5 2.5-2.5h13.5', 'M4 6.5V4h2.5M4 6.5h2.5V4'],
    ['Small turn', '1 unit', 'M4 20V5q0-1 1-1h15', 'M4 5V4h1M4 5h1V4']
  ]
  const joins = [
    ['Single joint', 'End on the centreline', 'M3 12H21M12 4V12', 'M3 12H21M12 4V12', [12, 12]],
    ['Crossing', 'Continue through', 'M3 12H21M12 4V16', 'M12 12V16M11.5 16h1'],
    ['Overlap', 'Omit the hidden stroke', 'M3 12h5.4M15.6 12H21M12 4v16', 'M9.2 12h2M12.8 12h2']
  ]
  const cells = { 'measuring-a-gap': gap, 'corners-and-junctions': corners, 'how-strokes-meet': joins }[section]
  if (!Array.isArray(cells)) return ''
  return '<figure class="examples">' + cells.map(([label, note, d, annotation, point]) =>
    '<div><svg viewBox="0 0 24 24" aria-hidden="true" fill="none">' +
    '<path d="' + guides.units + guides.fourths + '" stroke="currentColor" stroke-opacity=".18" stroke-width=".06"/>' +
    '<path d="' + d + '" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/>' +
    '<path d="' + annotation + '" stroke="#4B93FF" stroke-width=".26"/>' +
    (point ? '<circle cx="' + point[0] + '" cy="' + point[1] + '" r=".47" fill="#4B93FF"/>' : '') +
    '</svg><b>' + label + '</b><small>' + note + '</small></div>').join('') + '</figure>'
}
