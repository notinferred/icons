import data from '../dist-worker/sites.json' with { type: 'json' }
import { siteIcons } from './handler.mjs'

export default { fetch: siteIcons(data) }
