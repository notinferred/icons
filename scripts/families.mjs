// Construction families group drawings by the part they share. The separate
// search taxonomy groups them by use. A diagram can belong to several searches.
export const roles = {
  action: ['Simple action', 'Try 14 px for a familiar action. Reserve 12 px for simple direction cues.'],
  object: ['Object', 'Start at 16 px. Compare the silhouette and its identifying detail with adjacent controls.'],
  state: ['State or modifier', 'Try 16 or 18 px. Keep the host steady when the state changes.'],
  detail: ['Detailed object', 'Check at 16 and 18 px. Keep the distinguishing feature and clear space around it.']
}

export const families = []
function group(name, frame, advice, members) {
  const entries = Object.entries(members).flatMap(([role, ids]) => ids.split(' ').map(id => [id, role]))
  families.push({ name, frame, advice, entries })
}

group('Straight arrows', 'axis', 'Keep the shaft on its centre axis. Rotate the entire head and shaft together so opposite directions have equal reach.', {
  action: 'arrow-left arrow-right arrow-up arrow-down arrow-left-right arrow-up-down move'
})
group('Diagonal arrows', 'diagonal', 'Set the shaft on a 45° diagonal. Balance the two straight runs that form the open arrowhead.', {
  action: 'arrow-up-right arrow-up-left arrow-down-right arrow-down-left'
})
group('Direction cues', 'compact', 'Preserve equal arms and a clear point. Keep both chevrons the same size and centre the pair as a unit.', {
  action: 'chevron-down chevron-left chevron-right chevron-up chevrons-left chevrons-right chevrons-up chevrons-down chevrons-up-down'
})
group('Turn and reply', 'wide', 'Keep the point visible clear of the bend. Use the same direction for a reply whether one person or many will receive it.', {
  action: 'reply forward corner-down-left corner-down-right', state: 'reply-all'
})
group('Direction in a ring', 'circle', 'Keep the outside circle fixed and rotate the arrow inside it. Compare both head tips against the ring.', {
  action: 'circle-arrow-left circle-arrow-right circle-arrow-up circle-arrow-down'
})
group('Open and enter', 'square', 'The crossing direction carries the action. Leave the interrupted edge clear of the shaft and its rounded tips.', {
  action: 'external-link log-in log-out import'
})
group('Navigation landmarks', 'square', 'Use the diagonals to check the roof, cursor and compass point. Preserve the tip that identifies each silhouette.', {
  object: 'house compass pointer'
})
group('Menu and overflow', 'compact', 'Keep the outer marks equally distant from the centre. Use a single axis for the row or column.', {
  action: 'menu ellipsis ellipsis-vertical'
})
group('Window', 'wide', 'Use the landscape shell. Reserve a title strip for controls, then clear the space below it for content.', {
  object: 'app-window browser web-app', detail: 'app-code picture-in-picture'
})
group('Panels', 'wide', 'Keep the panel frame and its four turns fixed. Move only the divider or the collapse cue when changing sides.', {
  object: 'panel-left panel-right panel-top panel-bottom columns rows split', state: 'sidebar-collapse sidebar-expand'
})
group('Grid and layout', 'square', 'Align repeated edges across rows. Keep the gutters open and compare their painted widths in both directions.', {
  object: 'grid table layout-dashboard table-properties', detail: 'layers'
})
group('Window actions', 'square', 'Align corner tips across both axes. Preserve the distance to the frame as the corners open or close.', {
  action: 'fullscreen exit-fullscreen window-minimize window-maximize', state: 'window-restore'
})
group('Grips', 'compact', 'Space the dot centres evenly in both directions. Give every dot the same diameter within one drawing.', {
  action: 'grip-vertical grip-horizontal grip-dots'
})
group('List', 'wide', 'Anchor all bullets to one column. Shorten the lower rows together before placing a clock, lens or restart arrow.', {
  object: 'list list-ordered list-checks list-tree', state: 'list-clock list-restart list-search'
})
group('Search lens', 'diagonal', 'Keep the rim and handle identical. Place the handle on the radius and keep any sign clear of the glass edge.', {
  action: 'search', state: 'search-x zoom-in zoom-out'
})
group('Filter and sort', 'wide', 'Step the line lengths deliberately. Keep a funnel throat or sort arrow clear of the neighbouring lines.', {
  action: 'filter list-filter sort-ascending sort-descending', state: 'funnel-x'
})
group('Saved items', 'tall', 'Keep the bookmark notch and pin point sharp. Place a check inside the body or interrupt it for the off slash.', {
  object: 'bookmark pin tag', state: 'bookmark-check bookmark-heart bookmark-star pin-off'
})
group('Favourites', 'square', 'Keep the five points on the same rays. Centre the half state vertically. Cut back the same two edges for each lower-right action.', {
  object: 'star', state: 'star-half star-plus star-minus star-check star-off'
})
group('Aim and selection', 'circle', 'Check the central opening first. Keep concentric rings even and the sight line easy to distinguish from a filled dot.', {
  object: 'target focus scan', detail: 'binoculars lasso scan-face'
})
group('Action signs', 'compact', 'Align the intersection to the grid and keep both arms equally long. Leave a clear lane between repeated ticks.', {
  action: 'plus minus x check check-check asterisk'
})
group('Copies', 'square', 'Keep the two sheet offsets and the front sheet corners identical. Centre a single action on the front sheet.', {
  action: 'copy', state: 'copy-check copy-plus copy-x'
})
group('Clipboard', 'tall', 'Use one clip and one board. Leave air beneath the clip. Cut the board back when a lock hangs outside.', {
  object: 'clipboard', state: 'clipboard-check clipboard-x clipboard-list clipboard-lock paste'
})
group('Writing and cutting', 'diagonal', 'Align the active edge with the diagonal. Keep the gap between blades, nib or eraser end distinct from a decorative seam.', {
  action: 'pencil square-pen eraser scissors crop ruler'
})
group('Keep and discard', 'square', 'Use the outer silhouette first. The small inset identifies Save, while the handle and lid identify Trash.', {
  action: 'save trash'
})
group('Return and repeat', 'axis', 'Land the arrowhead at the end of its own curve. Check the opening against the opposite end of the path.', {
  action: 'rotate-cw rotate-ccw refresh-cw undo redo restore replace repeat'
})
group('Square options', 'square', 'Start with the square and its three-unit turns. Centre the sign inside the same unchanged outline.', {
  object: 'square', state: 'square-check square-minus square-plus square-x select-all'
})
group('Switches', 'wide', 'Use one track. Mirror the knob around x = 12 and keep the same gap to both ends.', {
  state: 'toggle-left toggle-right'
})
group('Inputs', 'wide', 'Keep the value and control areas distinct. Test the disclosure tip, insertion point or selection dot in a real field.', {
  object: 'input list-select radio-group text-cursor'
})
group('Settings', 'square', 'Space repeated teeth and slider stops consistently. Centre each stop on its rail.', {
  object: 'sliders', detail: 'settings'
})
group('Basic outlines', 'axis', 'Keep enough open area to recognise the shape. Give the triangle a stable base and centre the dot optically.', {
  object: 'triangle circle-dot'
})
group('Type and emphasis', 'tall', 'Keep a common baseline and cap height. Draw each stem once and leave both counters of the B open.', {
  action: 'type bold italic underline strikethrough quote'
})
group('Paragraphs', 'wide', 'Align the anchored ends of each line exactly. Let the short ends show the alignment or make space for a return.', {
  action: 'text align-left align-center align-right align-justify wrap-text'
})
group('Writing systems', 'square', 'Keep the letter and ideograph individually readable. Leave space at their nearest diagonal strokes.', {
  detail: 'languages'
})
group('Punctuation', 'axis', 'Mirror paired delimiters and keep their openings visible. Extend crossings equally past the main strokes.', {
  action: 'braces brackets parentheses hash code code-xml'
})

group('Visibility', 'wide', 'Keep the eye line horizontal. Preserve the lens opening unless the closed lid or the slash replaces it.', {
  object: 'eye', state: 'eye-off eye-closed'
})
group('Key', 'diagonal', 'Preserve the swept bow, hole and stepped blade. Use the same upper-left sign position for add, remove and confirm. Mask only the part behind an off slash.', {
  object: 'key', state: 'key-square key-plus key-minus key-check key-off'
})
group('Key attachment', 'diagonal', 'Use the same lower-right key on each host. In the compact drawing the blade shortens by 0.25 units. Open the host around the bow.', {
  state: 'passkey file-key private-key folder-key shield-key'
})
group('Lock', 'tall', 'Keep the case corners and shackle feet in place. Open one side for Unlock. Centre the keyhole in the case. Keep the round head and flared foot solid where a smaller outline would close.', {
  object: 'lock', state: 'lock-open lock-keyhole lock-check lock-off'
})
group('Keyhole', 'tall', 'Centre the round opening over the flared stem. Leave space below the stem when fitting it inside a circle.', {
  object: 'keyhole', state: 'circle-keyhole'
})
group('Shield', 'tall', 'Keep the shoulder and lower point on the same axis. Centre the state above the taper. A slash may hide part of the border.', {
  object: 'shield', state: 'shield-check shield-alert shield-x shield-minus shield-plus shield-off shield-lock shield-wall'
})
group('Vault', 'square', 'Keep the hinges, door corners and wheel centre fixed. Space the spokes evenly. Clear the lower spokes where the backup arrow replaces them.', {
  detail: 'vault', state: 'vault-backup'
})
group('Codes', 'square', 'Treat gaps and marks as a pattern. Keep the finder squares, bar widths or grouped characters distinct from ordinary text.', {
  object: 'password', detail: 'qr-code barcode recovery-code'
})
group('Dice', 'square', 'Keep the square and its three-unit turns. Space the five dots at 4.5 units so each one falls across the pixels in the same way at 16 px.', {
  object: 'dice'
})
group('Identity proofs', 'square', 'Check the distinguishing detail inside the silhouette. Keep the fingerprint ridges separate, the seal visible and the hardware connector clear.', {
  detail: 'fingerprint certificate security-key'
})
group('Cookie', 'circle', 'Cut a recognisable bite from the disc. Separate the three dots from the edge and from one another.', {
  detail: 'cookie'
})
group('Person', 'tall', 'Centre the head over the shoulders. Leave the same distance below the head. Shorten the shoulders only where the attachment needs room.', {
  object: 'user users', state: 'user-plus user-minus user-check user-x user-lock user-round-cog circle-user'
})
group('Contact records', 'wide', 'Preserve the portrait opening. Give binding tabs, identity lines and the shoulder curve separate areas.', {
  detail: 'id-card contact'
})
group('Workplace', 'square', 'Keep the handle, door or windows distinct. Attach the building to one baseline and draw it only once.', {
  object: 'building briefcase'
})
group('Feedback', 'wide', 'Keep thumb length and cuff width consistent. Reverse the gesture without changing its weight.', {
  action: 'thumbs-up thumbs-down'
})
group('Bound pages', 'tall', 'Keep the cover and page block aligned. Draw the page edge once. Preserve the bookmark notch when it identifies a repository.', {
  object: 'book book-open notebook repository'
})
group('File', 'page', 'Start with the 15 × 19 page and its six-unit fold. Clear the fold before placing content. Interrupt the outside edge for an incoming arrow or corner attachment.', {
  object: 'file files sticky-note', state: 'file-search file-clock file-lock-2 file-down file-up file-input file-output file-plus file-minus file-check file-x file-warning file-scan file-star file-heart',
  detail: 'file-code file-text file-image file-archive file-chart file-json file-diff file-terminal file-spreadsheet'
})
group('Folder', 'wide', 'Keep the tab, slope and shoulders in place. Place signs inside the body. Open the lower edge for a lens, lock, person or pen.', {
  object: 'folder folders', state: 'folder-search folder-git-2 folder-input folder-output folder-open folder-pen folder-plus folder-minus folder-check folder-lock folder-heart folder-user folder-star'
})
group('Archive', 'wide', 'Set the lid slightly wider than the body. Keep the handle or return arrow centred beneath it.', {
  object: 'archive inbox', state: 'archive-restore'
})
group('Links', 'diagonal', 'Use parallel sides on opposing loops. Keep the open ends clear and preserve the diagonal when breaking a link.', {
  action: 'link unlink paperclip reference'
})
group('Transfer', 'axis', 'Centre the shaft over the bar or tray. Keep the head symmetrical and check the direction before adding a receiving edge.', {
  action: 'download upload arrow-down-to-line arrow-up-from-line'
})
group('Sharing', 'square', 'Maintain open space around the outward arrow or the links between endpoints. Keep the direction readable without colour.', {
  action: 'share share-2 send'
})
group('Mail', 'wide', 'Let the envelope fold meet at a single point. Separate a confirmation mark from the flap and keep the address loop open.', {
  object: 'mail message-square at-sign', state: 'mail-open mail-check'
})
group('Calls', 'diagonal', 'Keep the receiver ends and curve steady. Change only the upper-right direction or call waves. On Phone off, cross the narrow grip with a rising slash so both ends remain readable.', {
  object: 'phone', state: 'phone-incoming phone-outgoing phone-call phone-off'
})
group('Audio equipment', 'wide', 'Keep paired ear cups balanced. Separate the boom from the cup. Give the megaphone handle a clear attachment to its horn.', {
  object: 'headphones headset megaphone'
})
group('Ring and sign', 'circle', 'Use the same 9.5-unit outer radius. Align the inner sign to the centre and keep its tips clear of the rim. A slash can interrupt the ring.', {
  object: 'circle', state: 'circle-alert circle-check info circle-x circle-help circle-plus circle-minus circle-pause circle-off circle-play ban circle-dashed circle-dashed-check circle-star circle-heart'
})
group('Warnings and verification', 'square', 'Centre the signal in the usable part of its enclosure. Separate the exclamation dot, check tips and border.', {
  state: 'alert-triangle octagon-alert badge-check'
})
group('Progress', 'circle', 'Keep the rotation centre at 12, 12. Use consistent intervals and leave an identifiable gap in the resting shape.', {
  state: 'loader loader-lines'
})
group('Notifications', 'tall', 'Keep the dome and clapper in place. Use equal side strokes for ringing. Leave an opening in the dome when placing a state at its corner.', {
  object: 'bell', state: 'bell-dot bell-off bell-ring bell-check bell-plus bell-minus bell-z'
})
group('Monitoring', 'circle', 'Keep the radar rings concentric and the sweep clear. For an active incident, preserve the three rays and the clear light on the dome.', {
  object: 'radar', state: 'siren'
})
group('Help and attention', 'square', 'Preserve the flag edge and the buoy opening. Keep the parts visible on both light and dark surfaces.', {
  object: 'flag life-buoy'
})
group('Heart', 'square', 'Keep the lobes and lower point unchanged. Let the pulse peak rise between the lobes and stop clear of both sides.', {
  object: 'heart', state: 'heart-pulse heart-check heart-plus heart-minus'
})
group('Occasions', 'square', 'Check repeated details as pairs. The bow, cup handles and candles must remain distinct from the body.', {
  detail: 'gift trophy cake'
})
group('Weather', 'square', 'Separate repeated arms or bands. Preserve the asymmetric tip, branch or handle that identifies the shape.', {
  object: 'flame snowflake tornado umbrella'
})
group('Calendar', 'square', 'Keep both binding rings, header line and outer turns fixed. Clear the lower right for a clock or search lens.', {
  object: 'calendar', state: 'calendar-check calendar-plus calendar-minus calendar-x calendar-clock calendar-search', detail: 'calendar-days calendar-range'
})
group('Clock', 'circle', 'Keep the hands meeting on the pivot. Use one shortened rim for every lower-right modifier. Keep both ends of the rim clear.', {
  object: 'clock history latency', state: 'clock-alert clock-check clock-x clock-plus clock-pause'
})
group('Timer', 'timer', 'Keep the crown, side button and circle together. Allow the six dots room to separate in the compact drawing by enlarging both timer faces alike.', {
  object: 'timer', detail: 'one-time-code'
})
group('Alarm clock', 'alarm', 'Keep the 16-unit dial centred on (12, 13). Preserve both curved bells and feet. Only the hands, check or diagonal inside the dial change. The diagonal joins the rim at the right foot.', {
  object: 'alarm-clock', state: 'alarm-clock-check alarm-clock-off'
})
group('Duration', 'axis', 'Match the two halves. Show a deliberate crossing or a clear opening at the waist.', {
  object: 'hourglass infinity'
})

group('Displays', 'wide', 'Keep the display corners even and the stand centred. Keep a narrow second device separate from the wide screen behind it.', {
  object: 'monitor laptop', state: 'monitor-off network-monitor', detail: 'devices'
})
group('Handheld devices', 'tall', 'Use the height and width of the frame to distinguish devices. Keep the inset detail centred and separate from the edge.', {
  object: 'smartphone tablet watch mouse'
})
group('Connections', 'diagonal', 'Keep paired pins parallel. Align the wire to each connector and leave room for a slash or charge indicator.', {
  object: 'plug usb cable ethernet-port ethernet-plug', state: 'plug-off plug-zap ethernet-port-off'
})
group('Keyboard', 'wide', 'Keep key rows straight and leave space for the long space bar. Drop a row in the compact drawing before reducing the gaps.', {
  detail: 'keyboard', state: 'keyboard-off'
})
group('Keyboard actions', 'compact', 'Match the paired loops and the key legends. Keep the return arrow, option diagonal and backspace sign easy to tell apart.', {
  action: 'command option backspace return'
})
group('Power', 'wide', 'Preserve the gap around the power stem. Keep the bolt points clear. Keep a battery terminal distinct from the body and the charge symbol clear of its ends.', {
  action: 'power bolt', object: 'battery', state: 'battery-charging'
})
group('Hardware', 'wide', 'Keep repeated pins and lights evenly spaced. Read the device from its outline first, then add the minimum number of slots or controls.', {
  detail: 'printer hard-drive memory-stick cpu router'
})
group('Wireless connection', 'tall', 'Keep the central stroke continuous through the symbol. Check the two triangular openings before removing the part behind a slash.', {
  object: 'bluetooth', state: 'bluetooth-off'
})
group('Equipment', 'square', 'Check symmetry around the main support. Separate the microscope stage, drone arms or panel divisions from the outer frame.', {
  detail: 'drone microscope solar-panel'
})
group('Globe', 'circle', 'Use the same ring as Circle. The longitude lines leave the poles at a clear angle. Near-parallel starts create a heavy patch. Keep the equator straight. On Globe shield, stop it at the first meridian to clear the shield shoulder.', {
  object: 'globe', state: 'globe-lock globe-shield globe-off'
})
group('Wireless signal', 'wide', 'Keep an even progression from the source to the largest wave. Preserve air between successive bands and give the final dot enough ink.', {
  object: 'radio rss hotspot', state: 'hotspot-off'
})
group('Wi-Fi', 'wide', 'A continuous band shows a level of reception. Leave the ends of weaker bands in place. For a badge, interrupt the lower waves and move the dot left to clear the padlock.', {
  object: 'wifi', state: 'wifi-low wifi-medium wifi-check wifi-lock wifi-alert wifi-x wifi-off'
})
group('Cellular signal', 'square', 'Keep all four columns on one baseline. Use a solid stroke for each active bar. Stack equal dashes at a five-unit pitch so the rising shape stays visible at low reception.', {
  object: 'signal', state: 'signal-low signal-medium signal-high signal-x signal-off'
})
group('Network links', 'wide', 'Keep both endpoints open on the centre axis. Interrupt the link to leave room for the cross or slash.', {
  object: 'network-link gateway', state: 'network-link-x network-link-off'
})
group('Topology', 'square', 'Keep the corner nodes fixed. The mesh connects every pair. Separate the two segments of the virtual LAN with a dashed boundary.', {
  detail: 'network-ring network-mesh vlan'
})
group('Network traffic', 'wide', 'Keep the bus and the shaft fixed when reversing the arrow. Mobile data off uses a rising slash to clear both opposing arrowheads.', {
  action: 'network-receive network-transmit ping', state: 'mobile-data-off packet-loss'
})
group('Traffic control', 'wide', 'Follow each branch from its source to the tip. Keep the forwarding path open through the barrier.', {
  action: 'routing port-forwarding', detail: 'load-balancer'
})
group('Brickwork', 'wide', 'Stagger the vertical joints one row at a time. Keep three bricks along the bottom. In Firewall, remove the top row to give the flame room above the wall.', {
  object: 'bricks', detail: 'firewall'
})
group('Cloud', 'wide', 'Preserve the three lobes. Use the same baseline for enclosed signs. Open it when an arrow crosses the boundary.', {
  object: 'cloud', state: 'cloud-check cloud-x cloud-alert cloud-off cloud-download cloud-upload cloud-sync'
})
group('Linked nodes', 'square', 'Place node centres first. End connecting lines on the rim of each node and leave its centre clear. Keep the arrow or off slash distinct.', {
  detail: 'network waypoints webhook workflow binary-tree', state: 'webhook-off network-cog network-search'
})
group('Anchor', 'tall', 'Preserve the eye and centre stem. Balance the flukes and stop the arms at equal heights.', {
  object: 'anchor'
})
group('Appearance', 'circle', 'Centre the disc and preserve its open half. On Contrast, clip three parallel 45° hatch strokes to the right half and leave the other half clear.', {
  object: 'contrast moon sun sun-moon'
})
group('Playback', 'compact', 'Keep the central gap open on Pause. Balance the triangle optically and mirror whole pairs for previous and next.', {
  action: 'play pause stop skip-back skip-forward rewind fast-forward'
})
group('Image', 'square', 'Leave air between the sun, hill and frame. On an aperture, repeat the same direction of overlap around the central opening.', {
  object: 'image', detail: 'aperture gif'
})
group('Capture', 'wide', 'Preserve the lens, viewfinder or microphone capsule. Cut the obscured part behind the diagonal so the off variant reads as a single action.', {
  object: 'camera video mic', state: 'camera-off video-off mic-off'
})
group('Sound', 'wide', 'Use the same speaker shape for volume and mute. Preserve the openings in the notes and the space between consecutive waves.', {
  object: 'volume music', state: 'volume-x'
})
group('Drawing tools', 'diagonal', 'Keep the brush or wand tip distinct from its handle. Align the palette dots on a generous curve and vary the scale of the surrounding sparkles.', {
  object: 'paintbrush wand-2 sparkles', detail: 'palette'
})
group('Payment', 'wide', 'Keep the landscape silhouette and one distinguishing stripe, seal or notch. Keep the inner sign separate from the margins.', {
  object: 'credit-card ticket wallet banknote currency-dollar'
})
group('Shopping', 'square', 'Leave the bag handle open, separate the cart wheels and give the receipt a clear torn edge.', {
  object: 'shopping-bag shopping-cart receipt'
})
group('Locations', 'tall', 'Keep the marker opening clear. Preserve the direction of the map folds and give columns room under the roof of a landmark.', {
  object: 'map-pin map landmark'
})
group('Transport', 'wide', 'Place wheels on one baseline and keep both tyres the same size. Leave a clear cabin or deck above them.', {
  object: 'truck bus car scooter'
})
group('Health', 'square', 'Keep the cross centred on the building. Let the stethoscope leads meet cleanly at the stem and preserve the listener opening.', {
  object: 'hospital stethoscope'
})
group('Nature and balance', 'square', 'Leave air around an eye, the ends of returning arrows and both pans of the scale. Compare the silhouette first.', {
  object: 'fish recycle scale'
})
group('Bot', 'wide', 'Keep both eyes visible and attach the aerial at the centre. Reserve the speech corner for the message variant.', {
  object: 'bot', state: 'bot-message'
})
group('Bug', 'tall', 'Align the shell and head. Match all three pairs of legs. End each leg exactly at the shell so a round tip cannot protrude inside it.', {
  detail: 'bug'
})
group('Command prompt', 'wide', 'Keep the two legs of the prompt equal. Leave a space before the baseline mark and compare the same prompt inside a square.', {
  object: 'terminal square-terminal'
})
group('Code expressions', 'axis', 'Keep delimiter pairs balanced. Preserve spaces around the enclosed character and test the smallest dot separately.', {
  object: 'variable regex binary function braces-variable'
})
group('Building blocks', 'square', 'Size tabs and sockets together. Leave room to see the gap between the pieces and keep shared straight edges aligned.', {
  object: 'puzzle puzzle-piece blocks'
})
group('Revision graph', 'square', 'Keep the main rail straight. End links at node rims. At a branch, leave the rail at a clear angle. Keep the broken connection identifiable in a draft.', {
  object: 'git-branch git-commit git-merge git-fork git-compare git-pull-request', state: 'branch-delete git-pull-request-draft git-pull-request-closed diff'
})
group('Packages', 'square', 'Align edges at a shared vertex and continue the centre seam without a bulge. Leave a clean opening between the flaps of an open package.', {
  object: 'box package package-open'
})
group('Containers', 'wide', 'Keep repeated units aligned and equidistant. Leave one readable distinction between a single container, a stack and a connected cluster.', {
  object: 'container containers cluster pipeline'
})
group('Server', 'rack', 'Keep two 18-unit trays on the same centreline with 2.4 units of air between them. Centre each indicator inside its tray. For a lower-right state, end the lower tray before the modifier.', {
  object: 'server registry', state: 'server-cog server-off server-check server-x server-alert'
})
group('Launch', 'diagonal', 'Align the nose and exhaust to the same diagonal. Keep the porthole open and mirror the fins. Use a single exhaust stroke at small sizes.', {
  detail: 'rocket'
})
group('Work in progress', 'wide', 'Keep the feet and base on one line. Terminate stripes on the outside contour and preserve the widening silhouette.', {
  object: 'construction traffic-cone'
})
group('Laboratory', 'tall', 'Keep the lip centred over the neck. Separate the liquid level from the rim and stop it cleanly on the inside walls.', {
  object: 'test-tube flask'
})
group('Hand tools', 'diagonal', 'Use the diagonal as the handle axis. Keep the wrench jaws parallel with a short bevel at their base. Check both sides of the handle at the head.', {
  object: 'wrench hammer'
})
group('Database', 'tall', 'Keep the top ellipse and side walls fixed. Match the lower curves to the lip. Leave a gap around corner actions.', {
  object: 'database', state: 'database-plus database-backup database-lock database-zap'
})
group('Charts', 'square', 'Keep a shared baseline. Give columns, samples or sectors enough space to read individually and preserve the direction of the trend.', {
  object: 'chart-bar chart-column chart-line chart-pie chart-area trending-up trending-down activity logs', detail: 'scatter-chart'
})
group('Gauge', 'circle', 'Keep the needle clear of the ticks and the flat base. Leave the arc uninterrupted so it reads as a dial.', {
  detail: 'gauge'
})
group('Calculation', 'tall', 'Keep repeated keys evenly spaced. Align the division dots on the same axis and preserve the direction of the sigma corners.', {
  action: 'sigma divide', detail: 'calculator'
})
group('Passive components', 'axis', 'Keep the leads on one axis. Space parallel plates and windings evenly. Place the polarity mark by the straight plate. For the potentiometer, lower the resistor 3.5 units to fit the wiper. Meet its tip at the middle peak.', {
  object: 'resistor capacitor inductor crystal fuse', detail: 'potentiometer capacitor-polarized transformer'
})
group('Diodes', 'wide', 'Point the triangle at the cathode bar. For the LED, lower the diode 3.5 units and trim half a unit from the top and bottom to clear the outward rays while keeping the leads centred.', {
  object: 'diode', detail: 'led'
})
group('Bipolar transistors', 'tall', 'Keep the base and both branches fixed. Centre the arrow on the emitter. Point away from the base for NPN and towards it for PNP.', {
  detail: 'transistor-npn transistor-pnp'
})
group('MOS transistors', 'tall', 'Keep the gate separate from the channel. In the simplified CMOS convention only the P-channel device has an input bubble.', {
  detail: 'mosfet-n mosfet-p'
})
group('Circuit sources', 'circle', 'Keep the two vertical leads and circle fixed. Separate the polarity marks and keep the arrow or waveform clear of the rim.', {
  object: 'voltage-source current-source ac-source'
})
group('Circuit connections', 'axis', 'Keep both switch contacts open in the centre and move only the blade. Use a solid dot for a junction and leave air above and below a crossing.', {
  object: 'ground wire-junction wire-crossing', state: 'switch-open switch-closed'
})
group('Logic gates', 'wide', 'Keep the body and leads in place when adding an output bubble. Give the exclusive inputs a second parallel curve and keep the space between the curves open.', {
  object: 'logic-buffer logic-and logic-or logic-xor', detail: 'logic-not logic-nand logic-nor logic-xnor'
})
group('Signal blocks', 'wide', 'Align the input and output leads. Keep the amplifier polarity marks separate, the selector below the multiplexer and the clock wedge open.', {
  detail: 'op-amp multiplexer flip-flop'
})
group('Chip packages', 'tall', 'Keep the case and matching pin rows fixed. Omit the notch on Read and Write because it leaves only 0.65 units above the arrow. Reverse only the arrow.', {
  object: 'integrated-circuit', action: 'chip-read chip-write'
})
group('Pins and buses', 'wide', 'Use equal pitch for the contacts. Keep the bus straight and meet it with parallel diagonal branches.', {
  object: 'pin-header data-bus'
})
group('Board layout', 'square', 'Keep surface pads free of holes. A via has an open drill inside a copper ring. Preserve the outline when marking a zone to avoid.', {
  object: 'pcb-pad pcb-via pcb-footprint test-point', detail: 'pcb copper-pour pcb-keepout'
})
group('Board routing', 'diagonal', 'Keep both endpoints fixed when routing an airwire. Use 45° bends and keep paired traces parallel.', {
  object: 'pcb-airwire differential-pair', action: 'pcb-trace'
})
group('Bench instruments', 'wide', 'Keep controls apart from the display. Compare the curved and stepped traces at 16 px inside the same enclosure.', {
  detail: 'oscilloscope logic-analyzer multimeter bench-supply'
})
group('Bench tools', 'diagonal', 'Align the grip and tip. Distinguish the heated barrel and taper from the thin probe needle.', {
  object: 'test-probe soldering-iron'
})
group('Waveforms', 'wide', 'Keep the centre crossing level with both ends. Leave a point on each turn of the triangle wave and a smooth crest on the sine wave.', {
  object: 'sine-wave triangle-wave'
})
