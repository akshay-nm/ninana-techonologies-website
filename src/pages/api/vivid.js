// /vivid (rewrite in next.config.js): the Vivid app's index.html with the head of the project in ?id=,
// so a shared link previews that project and only that project. Logic: src/lib/vividHead.mjs.
import fs from 'node:fs'
import path from 'node:path'
import { projectId, withHead } from '../../lib/vividHead.mjs'

const DIR = path.join(process.cwd(), 'public', 'vivid')

export default function handler(req, res) {
  const html = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8')
  const id = projectId(req.query.id)
  let meta = null
  try {
    meta = JSON.parse(fs.readFileSync(path.join(DIR, id, 'meta.json'), 'utf8'))
  } catch {
    // no meta for this project: the plain Vivid head
  }
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=86400')
  res.status(200).send(withHead(html, id, meta))
}
