// Renderiza frames con Playwright/SwiftShader y los pasa a ffmpeg (shard opcional).
// Uso: node render.mjs stills | node render.mjs video [shardIndex shardCount]
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const dir = path.dirname(fileURLToPath(import.meta.url))
const mode = process.argv[2] || 'stills'
const shard = +(process.argv[3] || 0), shards = +(process.argv[4] || 1)
const FPS = 30
const t0 = Date.now()
const exe = process.env.CHROME_EXE || (await import('node:fs')).existsSync('/opt/hatch/bin/hatch-chromium-sandbox') ? (process.env.CHROME_EXE || '/opt/hatch/bin/hatch-chromium-sandbox') : undefined
const browser = await chromium.launch({ executablePath: exe, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] })
const page = await browser.newPage({ viewport: { width: 540, height: 960 } })
page.on('pageerror', e => console.error('PAGEERROR', e.message))
await page.goto('file://' + path.join(dir, 'index.html'))
await page.waitForFunction(() => window.app && window.DURATION, null, { timeout: 60000 })
const duration = await page.evaluate(() => window.DURATION)
console.log('duration', duration, 'setup_s', ((Date.now() - t0) / 1000).toFixed(1))

if (mode === 'stills') {
  mkdirSync(path.join(dir, 'stills'), { recursive: true })
  const times = await page.evaluate(() => window.TIMED.map(l => +(l.start + Math.min(0.8, l.dur / 2)).toFixed(2)))
  for (let i = 0; i < times.length; i++) {
    await page.evaluate(t => window.app.renderAt(t), times[i])
    await page.locator('canvas').screenshot({ path: path.join(dir, 'stills', `still-${String(i + 1).padStart(2, '0')}.png`) })
    console.log('still', i + 1, times[i])
  }
} else {
  const total = Math.ceil(duration * FPS)
  const per = Math.ceil(total / shards)
  const from = shard * per, to = Math.min(total, from + per)
  const out = path.join(dir, shards > 1 ? `chunk-${shard}.mp4` : 'video-mudo.mp4')
  const ff = spawn('ffmpeg', ['-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '19', '-preset', 'veryfast', out], { stdio: ['pipe', 'inherit', 'inherit'] })
  for (let f = from; f < to; f++) {
    const dataUrl = await page.evaluate(t => { window.app.renderAt(t); return document.querySelector('canvas').toDataURL('image/jpeg', 0.88) }, f / FPS)
    const buf = Buffer.from(dataUrl.split(',')[1], 'base64')
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r))
    if (f % 150 === 0) console.log('frame', f, '/', to, ((Date.now() - t0) / 1000).toFixed(0) + 's')
  }
  ff.stdin.end()
  await new Promise((res, rej) => ff.on('close', c => c === 0 ? res() : rej(new Error('ffmpeg ' + c))))
  console.log('VIDEO_OK', out, 'frames', to - from, 'total_s', ((Date.now() - t0) / 1000).toFixed(1))
}
await browser.close()
