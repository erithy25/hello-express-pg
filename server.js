const express = require('express')
const { Pool } = require('pg')

const app = express()

// The platform (Hangar/Railway/Hetzner) provides PORT. Bind 0.0.0.0 so the
// edge proxy can reach us. Fall back to 3000 for local runs.
const port = process.env.PORT || 3000

// Connect to Postgres via DATABASE_URL (injected by Hangar when a PostgreSQL
// block is wired to this service). The pool connects lazily on first query.
const pool = process.env.DATABASE_URL
  ? new Pool({ connectionString: process.env.DATABASE_URL })
  : null

app.get('/', async (req, res) => {
  let connected = false
  if (pool) {
    try {
      await pool.query('SELECT 1')
      connected = true
    } catch {
      connected = false
    }
  }

  // Static HTML only — no environment variables or request data are ever
  // rendered to the page.
  res.status(connected ? 200 : 503).type('html').send(page(connected, !!pool))
})

// Lightweight health check for the platform.
app.get('/healthz', (_req, res) => res.json({ ok: true }))

function page(connected, hasDatabaseUrl) {
  const status = connected
    ? 'Connected ✓'
    : hasDatabaseUrl
      ? 'Database unavailable'
      : 'No database configured'
  const color = connected ? '#34d399' : '#f87171'
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>hello-express-pg</title>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      body {
        min-height: 100vh; display: flex; align-items: center; justify-content: center;
        background: #0a0a0f; color: #fff;
        font-family: system-ui, -apple-system, sans-serif;
      }
      .card { text-align: center; padding: 2rem; }
      .dot {
        display: inline-block; width: 12px; height: 12px; border-radius: 50%;
        background: ${color}; box-shadow: 0 0 16px ${color}; margin-right: .5rem;
      }
      h1 { font-size: 2rem; letter-spacing: -.03em; }
      p { color: #8b8b9a; margin-top: .75rem; font-size: .95rem; }
    </style>
  </head>
  <body>
    <div class="card">
      <h1><span class="dot"></span>${status}</h1>
      <p>Express + PostgreSQL, deployed with Hangar.</p>
    </div>
  </body>
</html>`
}

app.listen(port, '0.0.0.0', () => {
  // Log the port only — never log secrets like DATABASE_URL.
  console.log(`hello-express-pg listening on 0.0.0.0:${port}`)
})
