// Each additional control has a fixed reference, independent of future changes
// to its ink. Keep search themes separate from the shape used for inspection.
export const uiFrames = {}
function assign(frame, names) {
  for (const name of names.trim().split(/\s+/)) {
    if (Object.hasOwn(uiFrames, name)) throw Error('Duplicate keyline for ui/' + name)
    uiFrames[name] = frame
  }
}

assign('diagonal', `
  api-key bandage build edit-note eyedropper gavel marker phone-missed resize saw screwdriver syringe
  trowel zoom-fit
`)

assign('square', `
  add-node album align-objects-left api applause apps baseball-bat bathtub beach bear biohazard bird
  blender bone border-all border-none bowl bowling boxes brain bread broadcast burger business-person
  calendar-day calendar-week carrot cart-add cash-register cat category chalkboard charity chart-gantt
  chart-histogram chat chat-check chat-multiple chat-plus chat-typing checkbox-checked chess-board
  chicken chili chip-ai city clapperboard cloud-moon cloud-rain cloud-sun cloud-sun-rain cocktail
  code-block coins comment-off copy-link corner-up-left corner-up-right cow crane crown cup deer
  delete-forever deselect diamond dice dice-d20 directions discount distribute doctor dome-building
  donate door door-open drafts drumstick duck ear-off eject elevator event export factory fan faucet fax
  feather first-aid-kit flow-chart fog folder-tree football format-clear fuel funnel-chart gallery garage
  gears graduate graph graph-view group guitar hand hand-pointer hand-truck hand-wash hanging-sign
  heart-broken heart-filled heatmap helping-hand highlighter hippo hockey home-office hotdog image-plus
  insights leaderboard leaf lemon lighthouse lion lungs meteor molecule money-bag money-transfer
  monitor-code monitor-dual monkey mosquito notification-unread octagon outbox oven owl page-break pager
  paint-roller parking party penguin pentagon people-plus percent person-clock person-edit person-off
  person-search person-shield person-star person-tag pig pill pivot pizza plane plane-landing
  plane-takeoff podcast polygon-draw pool power-socket presentation profit psychology psychology-alt
  radiation reorder repeat-one restore-from-trash restroom rice-bowl road route sailboat satellite
  save-as scan-barcode scan-qr schema school screen-share scroll shapes-mix sheep ship shirt shuffle
  sign-language sink skiing skull slideshow smart-home smog snap-grid snooze soap spa spider split stamp
  star-filled star-half starburst storefront subscript subway superscript switch-account tags tape
  team-settings telescope tent text-type theater toilet-paper touchscreen tractor tram tv ungroup
  view-agenda view-kanban virus volcano vote warehouse weight-scale whale wheelchair workspaces x-ray
`)

assign('wide', `
  add-port ambulance atom bacon bacteria basket battery battery-low bed bee bezier-curve bicycle
  book-open box bridge butterfly cable-car camera-flip camera-retro car-battery car-crash caravan cast
  cheese cheque clear-all connect cubes cycling dashboard delete-sweep delivery-fast dog drill dumbbell
  dumpster elephant ev-charge face-mask family fast-forward flatbed-cart folder-move folder-special
  forklift fox frog gamepad gem glasses graduation-cap handcuffs handshake handyman hard-hat helicopter
  hotel hurricane incognito indent kitchen landscape link-add low-vision mail-attachment mail-filled
  mail-plus mail-spam mail-unread mail-x menu-open motorcycle mountain moving-truck network-switch
  newspaper octopus oil-can oil-well otter outdent paint-bucket pallet pan panel-bottom panel-top
  panorama paw pickup-truck piggy-bank pipeline playlist playlist-add progress-bar projector pump rainbow
  rectangle-rounded rewind road-barrier rug rule scanner service-bell settings-code shape-tool
  shuttle-van sidebar-left sidebar-right signature snail snowboarding sofa spell-check square-wave stairs
  stapler stroller subtitles sunrise sunset swatches swimming tab taxi text-size timeline toolbox turtle
  valve view-stream voicemail vr-headset warning-filled waves whistle wind window-close
`)

assign('tall', `
  admin-panel align-objects-center apple arrow-turn-left arrow-turn-right astronaut baby back-to-top
  backpack badge beaker beer bomb bookmark-add bookmark-filled breaker bucket card-view cell-tower chair
  chart-candlestick chess-bishop chess-king chess-knight chess-pawn chess-queen chess-rook child cleaning
  cloud-lightning cloud-snow clover coffee crutch cylinder database-search database-sync dna
  drafting-compass droplet drum ear egg film find-replace fire-extinguisher fist flag-checkered
  flag-filled footprints fridge ghost golf hexagon hiking horse hub humidity ice-cream jar lamp lightbulb
  luggage magnet medal merge monument mortar-pestle navigation newsletter nurse nut-bolt parachute
  passport pen-nib pen-tool person-cane pill-bottle play policy portrait pregnant priority-high rabbit
  radio restaurant ribbon ring running satellite-dish sd-card seedling shower signpost sim-card skating
  speaker spoon spray-can stopwatch street-view table-tennis text-color thermometer toast toilet tooth
  traffic-light train tree two-factor usb usb-cable utensils vial walk walkie-talkie washing-machine
  water-bottle water-glass webcam weight wheat whiskey wind-turbine wine-bottle wine-glass woman worm
`)

assign('circle', `
  accessibility baseball basketball chart-donut check-circle-filled chevron-circle-down
  chevron-circle-left chevron-circle-right chevron-circle-up circle-half emoji emoji-angry emoji-blank
  emoji-cry emoji-dizzy emoji-eye-roll emoji-flushed emoji-grimace emoji-grin emoji-kiss emoji-laugh
  emoji-love emoji-star-struck emoji-surprised emoji-sweat-smile emoji-tired emoji-tongue emoji-wink
  error in-progress info-filled my-location neutral-face no-smoking pending planet play-circle radio-on
  record refresh-circle replay restart sad smile soccer-ball stop-circle thermostat timezone
  travel-explore vinyl volleyball
`)

assign('axis', `
  collapse collapse-vertical equals expand expand-vertical first-page fit-width flip-horizontal
  flip-vertical greater-than greater-than-equal horizontal-rule last-page less-than less-than-equal
  line-spacing not-equal plus-minus unfold-less view-headline
`)

assign('compact', `
  braille caret-down caret-left caret-right caret-up flower format-heading format-paragraph format-quote
  pause skip-back skip-forward stop vector-square volume-low
`)

assign('page', `
  contract file-audio file-edit file-move file-pdf file-slides file-video invoice
`)
