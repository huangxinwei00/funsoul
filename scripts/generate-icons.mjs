import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'

function crc32(buf) {
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i]
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1))
  }
  return (c ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length, 0)
  const t = Buffer.from(type, 'ascii')
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(Buffer.concat([t, data])), 0)
  return Buffer.concat([len, t, data, crc])
}

function encodePng(width, height, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 6 // RGBA
  const raw = Buffer.alloc((width * 4 + 1) * height)
  for (let y = 0; y < height; y++) {
    raw[y * (width * 4 + 1)] = 0
    rgba.copy(raw, y * (width * 4 + 1) + 1, y * width * 4, (y + 1) * width * 4)
  }
  const idat = zlib.deflateSync(raw, { level: 9 })
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))])
}

function renderIcon(size) {
  const buf = Buffer.alloc(size * size * 4)
  const rad = size * 0.23
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x + 0.5) / size
      const v = (y + 0.5) / size
      // Rounded rect mask
      const dx = Math.max(rad - x, 0, x - (size - 1 - rad))
      const dy = Math.max(rad - y, 0, y - (size - 1 - rad))
      const dist = Math.hypot(dx, dy)
      let alpha = 255
      if (dist > rad) alpha = Math.max(0, Math.round((1 - (dist - rad)) * 255))

      // Warm gradient #E8743B -> #F2A93B
      const t = (u + v) * 0.5
      let r = Math.round(232 + (242 - 232) * t)
      let g = Math.round(116 + (169 - 116) * t)
      let b = Math.round(59 + (59 - 59) * t)

      // Eyes
      const eyeL = Math.hypot(u - 0.36, v - 0.41)
      const eyeR = Math.hypot(u - 0.64, v - 0.41)
      let fg = eyeL < 0.062 || eyeR < 0.062

      // Smile arc centered at (0.5, 0.50), radius 0.24, lower part
      const sd = Math.hypot(u - 0.5, v - 0.5)
      if (!fg && v > 0.57 && u > 0.28 && u < 0.72 && Math.abs(sd - 0.235) < 0.036) {
        fg = true
      }

      // 4-point spark at top-right (0.75, 0.31)
      const sx = Math.abs(u - 0.75)
      const sy = Math.abs(v - 0.31)
      const spark = Math.pow(sx, 0.6) + Math.pow(sy, 0.6) < Math.pow(0.11, 0.6)

      if (fg) {
        r = 255
        g = 253
        b = 249
      } else if (spark) {
        r = 255
        g = 244
        b = 210
      }

      const idx = (y * size + x) * 4
      buf[idx] = r
      buf[idx + 1] = g
      buf[idx + 2] = b
      buf[idx + 3] = alpha
    }
  }
  return encodePng(size, size, buf)
}

const outDir = path.resolve('docs/public/icons')
fs.mkdirSync(outDir, { recursive: true })
for (const size of [192, 512]) {
  fs.writeFileSync(path.join(outDir, `icon-${size}.png`), renderIcon(size))
  console.log(`Generated icons/icon-${size}.png`)
}
