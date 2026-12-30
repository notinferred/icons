// A family says what a drawing is. A part says precisely which segments it
// reuses. Positions belong to a host and task, never to every use of a symbol.
export function shapeRules({ variants, part, slot }) {
  const same = (host, suffixes, others = '') =>
    variants(host, suffixes.split(' ').map(s => host + '-' + s).join(' ') + ' ' + others)

  same('key', 'square check minus plus off', 'ui/api-key')
  same('lock', 'open check off keyhole', 'private-key')
  same('shield', 'alert check key lock minus off plus wall x')
  same('vault', 'backup')
  same('bookmark', 'check heart star', 'ui/bookmark-filled ui/bookmark-add')
  same('star', 'check half minus off plus', 'ui/star-filled ui/star-half')
  same('heart', 'check minus plus pulse', 'ui/heart-broken ui/heart-filled')
  same('file', 'archive chart check clock code diff down heart image input json key lock-2 minus output plus search spreadsheet star terminal text up warning x',
    'ui/file-audio ui/file-video ui/file-move ui/file-pdf ui/file-slides ui/file-edit')
  same('folder', 'check git-2 heart input key lock minus open output pen plus search star user', 'ui/folder-special ui/folder-move')
  same('user', 'check minus lock plus round-cog x', 'passkey ui/person-clock ui/person-edit ui/person-off ui/person-search ui/person-shield ui/person-star ui/person-tag')
  same('circle', 'alert arrow-down arrow-left arrow-right arrow-up check dashed dot heart help keyhole minus off pause play plus star user x',
    'ui/chevron-circle-right ui/chevron-circle-left ui/chevron-circle-up ui/chevron-circle-down ui/circle-half')
  same('circle-dashed', 'check')
  variants('circle-check', 'ui/check-circle-filled')
  variants('circle-alert', 'ui/error')
  same('square', 'check minus pen plus terminal x')
  same('copy', 'check plus x', 'ui/copy-link')
  same('clipboard', 'check list lock x')
  same('archive', 'restore')
  same('pin', 'off')
  same('mail', 'check open', 'ui/mail-unread ui/mail-plus ui/mail-x ui/mail-attachment ui/mail-spam ui/mail-filled')
  same('phone', 'incoming outgoing call off', 'ui/phone-missed')
  same('search', 'x', 'zoom-in zoom-out ui/zoom-fit')
  same('list', 'checks clock filter ordered restart search tree')
  same('cloud', 'alert check download off sync upload x')
  same('alarm-clock', 'check off')
  same('bell', 'check dot minus off plus ring z')
  same('clock', 'alert check pause plus x')
  same('calendar', 'check clock days minus plus range search x', 'ui/calendar-day ui/calendar-week')
  same('server', 'alert check cog off x')
  same('database', 'backup lock plus zap', 'ui/database-search ui/database-sync')
  same('globe', 'lock off shield', 'ui/travel-explore')
  same('network', 'cog search')
  same('network-link', 'off x')
  same('signal', 'high low medium off x')
  same('wifi', 'alert check low lock medium off x')
  variants('network-ring', 'network-mesh')
  same('keyboard', 'off')
  same('monitor', 'off', 'network-monitor ui/monitor-code')
  same('hotspot', 'off')
  same('plug', 'off zap')
  same('webhook', 'off')
  same('ethernet-port', 'off')
  same('bluetooth', 'off')
  same('mic', 'off')
  same('camera', 'off', 'ui/camera-flip ui/camera-retro')
  same('video', 'off')
  same('eye', 'off closed')
  same('volume', 'x', 'ui/volume-low')
  same('battery', 'charging', 'ui/battery ui/battery-low')
  same('git-pull-request', 'closed draft')
  same('bot', 'message')
  same('capacitor', 'polarized')
  same('ui/chat', 'check plus multiple typing', 'ui/comment-off')
  same('ui/door', 'open')
  same('ui/plane', 'landing takeoff')
  same('ui/ear', 'off')
  same('ui/playlist', 'add')
  variants('flag', 'ui/flag-filled ui/flag-checkered')
  variants('alert-triangle', 'ui/warning-filled')
  variants('info', 'ui/info-filled')
  variants('truck', 'ui/moving-truck ui/ambulance')
  variants('repeat', 'ui/repeat-one')
  variants('diode', 'led')
  variants('resistor', 'potentiometer')
  variants('integrated-circuit', 'chip-read chip-write')
  variants('logic-buffer', 'logic-not')
  variants('logic-and', 'logic-nand')
  variants('logic-or', 'logic-nor logic-xor')
  variants('logic-xor', 'logic-xnor')
  variants('ui/equals', 'ui/not-equal')

  variants('trash', 'ui/delete-forever ui/delete-sweep ui/restore-from-trash')
  variants('save', 'ui/save-as')
  variants('link', 'ui/link-add unlink')
  variants('users', 'ui/people-plus ui/team-settings')
  variants('shopping-cart', 'ui/cart-add')
  variants('filter', 'funnel-x')
  variants('file', 'ui/invoice ui/contract')
  variants('scan', 'file-scan scan-face ui/scan-qr ui/scan-barcode')
  variants('menu', 'ui/menu-open')
  variants('ui/psychology', 'ui/psychology-alt')
  variants('ui/hand', 'ui/hand-pointer ui/pan')
  variants('ui/greater-than', 'ui/greater-than-equal')
  variants('ui/less-than', 'ui/less-than-equal')
  variants('ui/expand', 'ui/expand-vertical')
  variants('ui/collapse', 'ui/collapse-vertical')
  variants('book', 'book-open')
  variants('book-open', 'ui/book-open')
  variants('table', 'table-properties')
  variants('panel-left', 'sidebar-collapse sidebar-expand ui/sidebar-left')
  variants('panel-right', 'ui/sidebar-right')
  variants('panel-top', 'ui/panel-top')
  variants('panel-bottom', 'ui/panel-bottom')
  variants('image', 'ui/image-plus ui/gallery')
  variants('check', 'check-check')
  variants('list', 'list-select')
  variants('share', 'share-2')
  variants('reply', 'reply-all')
  variants('package', 'package-open')
  variants('sun', 'sun-moon')
  variants('timer', 'one-time-code ui/stopwatch')
  variants('ellipsis', 'ellipsis-vertical')
  variants('cloud', 'ui/cloud-moon ui/cloud-sun ui/cloud-rain ui/cloud-snow ui/cloud-lightning')
  variants('ui/cloud-sun', 'ui/cloud-sun-rain')
  variants('dice', 'ui/dice')
  variants('ui/dice', 'ui/dice-d20')
  variants('ui/droplet', 'ui/humidity')
  variants('puzzle', 'puzzle-piece')
  variants('select-all', 'ui/deselect')
  variants('circle-dot', 'ui/radio-on')
  variants('square-check', 'ui/checkbox-checked')
  variants('ui/pen-tool', 'ui/pen-nib')
  variants('ui/group', 'ui/ungroup')
  variants('monitor', 'ui/screen-share ui/monitor-dual')
  variants('calendar', 'ui/event')
  variants('globe', 'ui/timezone')
  variants('braces', 'braces-variable')
  variants('code', 'code-xml ui/code-block')
  variants('car', 'ui/car-crash')
  variants('circle-play', 'ui/play-circle')
  variants('stop', 'ui/stop-circle')
  variants('tag', 'ui/tags ui/discount')
  variants('square', 'ui/notification-unread')

  const faces = 'ui/smile ui/neutral-face ui/sad ui/emoji-sweat-smile ui/emoji-wink ui/emoji-star-struck ui/emoji-tongue ui/emoji-kiss ui/emoji-angry ui/emoji-dizzy ui/emoji-laugh ui/emoji-grin ui/emoji-cry ui/emoji-surprised ui/emoji-tired ui/emoji-flushed ui/emoji-grimace ui/emoji-eye-roll ui/emoji'
  variants('ui/emoji-blank', faces + ' ui/emoji-love')
  part('face-rim', 'ui/smile', faces.slice('ui/smile '.length), 0, 4)
  part('key', 'key', 'key-plus key-minus key-check ui/api-key')
  part('key-blade', 'key', 'key-square', 0, 8)
  part('key-hole', 'key', 'key-square key-off', -3)
  part('lock-case', 'lock', 'lock-open lock-check lock-keyhole', 0, 10)
  part('closed-shackle', 'lock', 'lock-check lock-keyhole', 10, 14)
  part('shield', 'shield', 'shield-alert shield-check shield-lock shield-minus shield-plus shield-wall shield-x')
  part('round-frame', 'circle', 'aperture ban circle-alert circle-arrow-down circle-arrow-left circle-arrow-right circle-arrow-up circle-check circle-dot circle-heart circle-help circle-keyhole circle-minus circle-pause circle-play circle-plus circle-star circle-user circle-x clock compass contrast globe info life-buoy stop target ui/chevron-circle-right ui/chevron-circle-left ui/chevron-circle-down ui/chevron-circle-up ui/play-circle ui/stop-circle ui/check-circle-filled ui/emoji-love ui/emoji-blank ui/soccer-ball ui/radio-on ui/error ui/info-filled ui/pending ui/circle-half')
  part('dashed-ring', 'circle-dashed', 'circle-dashed-check')
  part('square-frame', 'square', 'dice diff image pcb recovery-code square-check square-minus square-plus square-terminal square-x ui/checkbox-checked')
  part('bookmark', 'bookmark', 'bookmark-check bookmark-heart bookmark-star ui/bookmark-filled')
  part('heart', 'heart', 'heart-plus heart-minus heart-check heart-pulse ui/heart-broken ui/heart-filled')
  part('star', 'star', 'ui/star-filled ui/star-half')
  part('star-with-space', 'star-minus', 'star-plus star-check', 0, 9)
  part('flag', 'flag', 'ui/flag-filled')
  part('sheets', 'copy', 'copy-check copy-plus copy-x')
  part('clipboard', 'clipboard', 'clipboard-check clipboard-list clipboard-x')
  part('page', 'file', 'file-archive file-chart file-check file-code file-diff file-down file-image file-json file-minus file-plus file-spreadsheet file-terminal file-text file-up file-warning file-x ui/file-audio ui/file-video ui/file-pdf ui/file-slides ui/invoice')
  part('page-with-space', 'file-lock-2', 'file-search file-clock file-heart file-star', 0, 11)
  part('folder', 'folder', 'folder-check folder-git-2 folder-minus folder-plus')
  part('folder-with-space', 'folder-search', 'folder-user folder-lock folder-pen folder-heart folder-star', 0, 9)
  part('lens', 'search', 'search-x zoom-in zoom-out')
  part('receiver', 'phone', 'phone-call phone-incoming phone-outgoing ui/phone-missed')
  part('monitor', 'monitor', 'network-monitor ui/monitor-code')
  part('handset', 'smartphone', 'ui/two-factor')
  part('cloud', 'cloud', 'cloud-alert cloud-check cloud-x')
  part('transfer-cloud', 'cloud', 'cloud-upload cloud-download', 0, -1)
  part('profile', 'user-check', 'user-plus user-minus user-x', 0, 9)
  part('profile-with-space', 'user-lock', 'user-round-cog passkey ui/person-clock ui/person-search ui/person-edit ui/person-shield ui/person-star', 0, 8)
  part('notification-bell', 'bell-dot', 'bell-plus bell-minus bell-check bell-z', 0, 7)
  part('calendar', 'calendar', 'calendar-check calendar-days calendar-range calendar-minus calendar-plus calendar-x ui/calendar-week')
  part('alarm-dial', 'alarm-clock', 'alarm-clock-check alarm-clock-off', 0, 4)
  part('alarm-bells-and-feet', 'alarm-clock', 'alarm-clock-check alarm-clock-off', -8)
  part('clock-with-space', 'clock-alert', 'clock-check clock-pause clock-plus clock-x', 0, 5)
  part('timer-body', 'timer', 'one-time-code', 0, -2)
  part('antenna-waves', 'wifi-lock', 'wifi-alert wifi-x wifi-check', 0, 9)
  part('signal-bars', 'signal', 'signal-x')
  part('link-ends', 'network-link', 'network-link-off network-link-x gateway', 0, 8)
  part('network-nodes', 'network', 'network-search network-cog', 0, 20)
  part('server-with-space', 'server-alert', 'server-check server-x server-cog', 0, 22)
  part('database-with-space', 'database-lock', 'database-backup database-plus database-zap', 0, 11)
  part('chip-and-pins', 'chip-read', 'chip-write', 0, -5)
  part('switch-contacts', 'switch-open', 'switch-closed', 0, -2)
  part('terminals', 'voltage-source', 'current-source ac-source', 0, 8)
  part('probe-screen', 'oscilloscope', 'logic-analyzer', 0, -3)
  part('truck', 'truck', 'ui/moving-truck ui/ambulance')
  part('mail-with-space', 'ui/mail-plus', 'ui/mail-x ui/mail-attachment ui/mail-spam', 0, 12)

  // These attachments are shared across unrelated hosts.
  part('small-key', 'file-key', 'folder-key shield-key passkey private-key', -10)
  part('small-lock', 'file-lock-2', 'folder-lock clipboard-lock database-lock user-lock wifi-lock globe-lock', -14)
  part('small-lens', 'file-search', 'folder-search calendar-search list-search network-search', -6)
  part('small-clock', 'file-clock', 'calendar-clock list-clock', -7)
  part('small-cog', 'user-round-cog', 'network-cog', 8)
  part('favorite-star', 'ui/person-star', 'file-star folder-star', -11)
  part('favorite-heart', 'file-heart', 'folder-heart', -6)
  part('off-slash', 'circle-off', 'bell-off bluetooth-off camera-off cloud-off ethernet-port-off eye-off globe-off hotspot-off key-off keyboard-off lock-off mic-off monitor-off network-link-off pin-off plug-off server-off shield-off signal-off star-off video-off webhook-off wifi-off', 0, 2)
  part('return-slash', 'phone-off', 'mobile-data-off', 0, 2)

  part('warning-triangle', 'alert-triangle', 'ui/warning-filled', 0, 7)
  part('window-frame', 'app-window', 'app-code browser columns id-card input list-select panel-bottom panel-left panel-top rows sidebar-collapse sidebar-expand split table table-properties web-app ui/sidebar-left ui/panel-bottom ui/panel-top', 0, 10)
  part('left-panel', 'panel-left', 'sidebar-collapse sidebar-expand ui/sidebar-left columns table-properties')
  part('right-panel', 'panel-right', 'ui/sidebar-right')
  part('top-panel', 'panel-top', 'ui/panel-top')
  part('bottom-panel', 'panel-bottom', 'ui/panel-bottom')
  part('rows', 'rows', 'table')
  part('node-ring', 'network-ring', 'network-mesh')
  part('repeat-arrows', 'repeat', 'ui/repeat-one')
  part('return-arrow', 'rotate-ccw', 'history restore')
  part('moon', 'moon', 'sun-moon')
  part('play-control', 'circle-play', 'ui/play-circle')
  part('stop-control', 'stop', 'ui/stop-circle')
  part('replay-arrow', 'ui/replay', 'ui/restart')
  part('equal-sign', 'ui/equals', 'ui/not-equal')
  part('scan-corners', 'ui/scan-qr', 'ui/scan-barcode')
  part('chart-axes', 'ui/chart-gantt', 'ui/chart-histogram')
  part('archive-box', 'archive', 'archive-restore', 0, 16)
  part('battery-case', 'battery', 'ui/battery ui/battery-low', 0, 10)
  part('bell-dome', 'bell', 'bell-ring', 0, 6)
  part('book-pages', 'book-open', 'ui/book-open', 0, 8)
  part('book-cover', 'book', 'repository', 0, 10)
  part('box-edges', 'box', 'package', 0, 7)
  part('clipboard-clip', 'clipboard', 'clipboard-lock paste', 10, 20)
  part('transfer-tray', 'download', 'upload', 5, 11)
  part('page-fold', 'file', 'file-input file-output file-key ui/file-edit ui/file-move', 9, 13)
  part('page-transfer', 'file-input', 'file-output', 0, 13)
  part('folder-transfer', 'folder-input', 'folder-output', 0, 11)
  part('mail-panel', 'mail', 'ui/mail-filled ui/mail-unread', 0, 10)
  part('envelope-edges', 'mail-check', 'ui/mail-plus ui/mail-x ui/mail-attachment ui/mail-spam', 0, 8)
  part('display', 'monitor', 'ui/screen-share', 0, 10)
  part('top-tray', 'server', 'registry server-alert server-check server-cog server-x', 0, 10)
  part('lower-tray', 'server', 'registry', 13, 23)
  part('speaker', 'volume', 'volume-x ui/volume-low', 0, 7)
  part('switch-track', 'toggle-left', 'toggle-right', 0, 6)
  part('trash-can', 'trash', 'ui/delete-forever ui/restore-from-trash', 2, 14)
  part('truck-cab', 'truck', 'ui/delivery-fast', 6, 11)
  part('or-gate', 'logic-or', 'logic-nor logic-xor logic-xnor', 0, 5)
  part('and-gate', 'logic-and', 'logic-nand', 0, 5)
  part('chess-base', 'ui/chess-pawn', 'ui/chess-king ui/chess-queen ui/chess-bishop ui/chess-knight ui/chess-rook', 10, 20)
  part('weather-cloud', 'ui/cloud-rain', 'ui/cloud-lightning ui/cloud-snow ui/fog', 0, 22)
  part('drop', 'ui/droplet', 'ui/humidity', 0, 5)
  part('palm', 'ui/helping-hand', 'ui/charity ui/hand-wash', 2, 15)
  part('side-profile', 'ui/psychology', 'ui/psychology-alt', 0, 12)
  part('ear', 'ui/ear', 'ui/ear-off', 0, 5)
  part('speech-bubble', 'ui/chat', 'ui/chat-typing ui/chat-plus ui/chat-check')
  part('board', 'ui/chess-board', 'ui/code-block ui/border-all ui/heatmap ui/album ui/elevator', 0, 10)
  part('calendar-panel', 'calendar', 'ui/calendar-day ui/event', 0, 16)

  const corner = 'lower-right'
  const favorites = 'Keep the star and heart equally legible without reducing either to fit the shallow folder panel.'
  slot('sidebar-actions', 'panel-left', [15, 12], 'inside', {
    'sidebar-collapse': ['chevron-left', 12], 'sidebar-expand': ['chevron-right', 12]
  })
  slot('calendar-details', 'calendar', [17.25, 16.5], corner, {
    'calendar-clock': ['clock', 15], 'calendar-search': ['search', 15]
  }, 'Leave the binding and top row undisturbed.')
  slot('calendar-event', 'calendar', [12, 15.5], 'inside', { 'ui/event': ['star', 'fill'] })
  slot('list-details', 'list', [17.25, 17], corner, {
    'list-clock': ['clock', 15], 'list-search': ['search', 15, undefined, 'small-lens'], 'list-restart': ['refresh-cw', 15]
  }, 'Keep the bullet column and first line intact. The lens sits slightly higher to clear its diagonal handle.')
  slot('database-details', 'database', [17.25, 17], corner, {
    'database-lock': ['lock', 11], 'database-plus': ['plus', 11], 'database-zap': ['bolt', 11],
    'database-backup': ['refresh-cw', 11], 'ui/database-search': ['search', 'badge']
  }, 'Keep the top ellipse whole and interrupt the lower shelf.')
  slot('network-details', 'network', [17.25, 17], corner, {
    'network-search': ['search', 23, undefined, 'small-lens'], 'network-cog': ['settings', 23]
  }, 'Replace the third node and keep the other two. The lens sits slightly higher to clear its diagonal handle.')
  slot('mail-actions', 'mail', [17.5, 17.5], corner, {
    'mail-check': ['check', 12], 'ui/mail-plus': ['plus', 12], 'ui/mail-x': ['x', 12],
    'ui/mail-attachment': ['paperclip', 12]
  }, 'Keep the two flap diagonals visible.')
  slot('chat-actions', 'ui/chat', [17, 17.5], corner, {
    'ui/chat-plus': ['plus', 'badge'], 'ui/chat-check': ['check', 'badge']
  }, 'The tail on the left balances the action on the right.')
  slot('bookmark-check', 'bookmark', [12, 9.5], 'inside', { 'bookmark-check': ['check', 8] })
  slot('bookmark-add', 'bookmark', [17.5, 17.5], corner, {
    'ui/bookmark-add': ['plus', 7]
  }, 'Existing exception. The open right edge frames the plus. Compare Bookmark check before adding another state.')
  slot('shield-interior', 'shield', [12, 11.5], 'inside', { 'shield-lock': ['lock', 8] })
  slot('clipboard-security', 'clipboard', [17, 17], corner, {
    'clipboard-lock': ['lock', 20]
  }, 'Keep the clip intact and allow room for the shackle.')
  slot('private-key', 'lock', [17, 17], corner, {
    'private-key': ['key', 10]
  }, 'The large key needs an opening in the case.')
  slot('alarm-action', 'alarm-clock', [12, 13], 'inside', { 'alarm-clock-check': ['check', 4, 7] })
  slot('cart-action', 'shopping-cart', [17.5, 6.5], 'upper-right', {
    'ui/cart-add': ['plus', 7, 11]
  }, 'Keep the wheels and handle clear.')
  slot('reception-state', 'signal', [5.5, 5.5], 'upper-left', {
    'signal-x': ['x', 8]
  }, 'The increasing bars leave space above the shortest one.')
  slot('volume-state', 'volume', [18.5, 12], 'right', {
    'volume-x': ['x', 7]
  }, 'The cross takes the place of the sound waves.')
  slot('group-actions', 'users', [17.25, 18], corner, {
    'ui/people-plus': ['plus', 10]
  }, 'Keep both heads visible above the action.')
  slot('playlist-action', 'ui/playlist', [17.5, 16.5], corner, {
    'ui/playlist-add': ['plus', 6]
  }, 'Reserve the space after the short final line.')
  slot('link-action', 'link', [17.5, 17.5], corner, {
    'ui/link-add': ['plus', 9]
  }, 'Keep the centre bar of the link unobstructed.')
  slot('image-action', 'image', [17, 17.5], corner, {
    'ui/image-plus': ['plus', 'badge']
  }, 'Leave the sky, sun and first peak intact.')
  slot('file-favorites', 'file', [17, 16.5], corner, {
    'file-star': ['star', 11], 'file-heart': ['heart', 11]
  }, favorites)
  slot('folder-favorites', 'folder', [17, 16.5], corner, {
    'folder-star': ['star', 9], 'folder-heart': ['heart', 9], 'ui/folder-special': ['star', 'badge']
  }, favorites)
  slot('bookmark-favorites', 'bookmark', [12, 9.5], 'inside', {
    'bookmark-star': ['star', 8], 'bookmark-heart': ['heart', 8]
  })
  slot('circle-favorites', 'circle', [12, 12], 'inside', {
    'circle-star': ['star', 4], 'circle-heart': ['heart', 4]
  })
  slot('lock-interior', 'lock', [12, 15.5], 'inside', {
    'lock-keyhole': ['keyhole', 14], 'lock-check': ['check', 14]
  }, 'The small keyhole needs a solid round head and flared foot. A scaled outline closes at the waist.')
  slot('keyhole-ring', 'circle', [12, 12], 'inside', { 'circle-keyhole': ['keyhole', 4] })
  slot('profile-details', 'user', [17, 17.25], corner, {
    'user-lock': ['lock', 8], 'user-round-cog': ['settings', 8], passkey: ['key', 8],
    'ui/person-star': ['star', 8], 'ui/person-clock': ['clock', 8], 'ui/person-search': ['search', 8],
    'ui/person-edit': ['pencil', 8], 'ui/person-tag': ['tag', 8], 'ui/person-shield': ['shield', 8]
  }, 'Leave the head whole and interrupt the shoulder to clear the attachment.')
  slot('file-details', 'file', [17, 16.5], corner, {
    'file-search': ['search', 11], 'file-key': ['key', 11], 'file-lock-2': ['lock', 11],
    'file-clock': ['clock', 11]
  }, 'The fold limits the available height. Keep the attachment clear of it.')
  slot('folder-details', 'folder', [17, 16.5], corner, {
    'folder-lock': ['lock', 9], 'folder-search': ['search', 9], 'folder-key': ['key', 8],
    'folder-pen': ['pencil', 9], 'folder-user': ['user', 9]
  }, 'A full attachment would touch the top seam in the shallow panel.')
  slot('shield-credentials', 'shield', [17, 16.5], corner, {
    'shield-key': ['key', 6]
  }, 'Leave space for the tip of the key and the left side of the shield.')
  slot('globe-protection', 'globe', [17, 16.5], corner, {
    'globe-lock': ['lock', -14], 'globe-shield': ['shield', 8],
    'ui/timezone': ['clock', 8], 'ui/travel-explore': ['search', 8]
  }, 'Leave the equator and left meridian visible.')
  slot('search-actions', 'search', [10.5, 10.5], 'inside', {
    'search-x': ['x', 6], 'zoom-in': ['plus', 6], 'zoom-out': ['minus', 6]
  })
  slot('cloud-transfer', 'cloud', [12, 15.75], 'inside', {
    'cloud-upload': ['upload', 4], 'cloud-download': ['download', 4]
  })
  function actions(base, from, anchor, marks, group = 'inside', reason) {
    const members = marks.split(' ').map(mark => [base + '-' + mark, [mark, from]])
    slot(base + '-actions', base, anchor, group, Object.fromEntries(members), reason)
  }
  actions('circle-dashed', 16, [12, 12], 'check')
  actions('network-link', 8, [12, 12], 'x')
  actions('clipboard', 20, [12, 14], 'check x')
  actions('star', 9, [17.75, 17.5], 'plus minus check', corner,
    'The check closes against a point at 16 px. Keep the same opening for all three actions.')
  actions('heart', 6, [12, 12], 'plus minus check')
  actions('key', 13, [5, 5], 'plus minus check', 'upper-left',
    'The stepped blade occupies the upper right and the round head reaches the bottom edge.')
  actions('file', 13, [12, 14.5], 'plus minus check x')
  actions('folder', 12, [12, 13.5], 'plus minus check')
  actions('circle', 4, [12, 12], 'plus minus check x')
  actions('square', 10, [12, 12], 'plus minus check x')
  actions('shield', 8, [12, 11.5], 'plus minus check x')
  actions('calendar', 16, [12, 15.5], 'plus minus check x')
  actions('copy', 16, [14, 14], 'plus check x')
  actions('cloud', 5, [12, 12.5], 'check x')
  actions('user', 9, [18, 10.5], 'plus minus check x', 'right', 'Keep the head and shoulders intact.')
  actions('bell', 7, [17.75, 5.5], 'plus minus check', 'upper-right', 'Leave the clapper and the lower rim intact.')
  actions('clock', 5, [19, 17.5], 'plus check x pause', corner, 'Keep the hands readable on the clock face.')
  actions('server', 22, [17.25, 17.5], 'check x', corner, 'Keep the complete top tray and both status lights.')
  actions('wifi', 9, [17.5, 17.5], 'check x lock', corner, 'Leave space between the reception bands.')
}
