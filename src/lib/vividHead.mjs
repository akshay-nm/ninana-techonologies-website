// Vivid's page head per project (served at /vivid?id=<project>; the app is built in ~/exp/bulma/web).
// The built index.html marks the per-project tags with <!-- vivid:meta --> ... <!-- /vivid:meta -->;
// each project's words and preview image live in public/vivid/<id>/meta.json. A link to one project
// never shows another (a unit is not the township). Unknown project: the plain Vivid head stays.

export const DEFAULT_PROJECT = 'royal-habitat' // same default as the app (bulma web/src/project.ts)
const BLOCK = /<!-- vivid:meta[\s\S]*?<!-- \/vivid:meta -->/

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** the project id a request asks for, as the app reads it */
export function projectId(raw) {
  return typeof raw === 'string' && /^[a-z0-9-]{1,60}$/.test(raw) ? raw : DEFAULT_PROJECT
}

/** html with its vivid:meta block replaced by project `id`'s tags from meta `m`; html unchanged when m is null */
export function withHead(html, id, m) {
  if (!m) return html
  const url = `https://ninana.in/vivid?id=${id}`
  const img = `https://ninana.in/vivid/${m.image}`
  const tags = [
    `<title>${esc(m.title)}</title>`,
    `<meta name="description" content="${esc(m.description)}" />`,
    `<link rel="canonical" href="${esc(url)}" />`,
    `<meta name="apple-mobile-web-app-title" content="${esc(m.appTitle)}" />`,
    `<meta property="og:title" content="${esc(m.ogTitle)}" />`,
    `<meta property="og:description" content="${esc(m.ogDescription)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:image" content="${esc(img)}" />`,
    `<meta property="og:image:alt" content="${esc(m.imageAlt)}" />`,
    `<meta name="twitter:title" content="${esc(m.ogTitle)}" />`,
    `<meta name="twitter:description" content="${esc(m.ogDescription)}" />`,
    `<meta name="twitter:image" content="${esc(img)}" />`,
  ]
  return html.replace(BLOCK, `<!-- vivid:meta ${id} -->\n    ${tags.join('\n    ')}\n    <!-- /vivid:meta -->`)
}
