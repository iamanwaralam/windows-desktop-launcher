import { deflateSync } from 'zlib'
import { writeFileSync } from 'fs'

const size = 512
const bytesPerPixel = 4
const scanlineLength = 1 + size * bytesPerPixel
const raw = Buffer.alloc(size * scanlineLength)

function crc32(buffer) {
  let crc = 0xffffffff

  for (const byte of buffer) {
    crc ^= byte
    for (let bit = 0; bit < 8; bit += 1) {
      crc = crc & 1 ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1
    }
  }

  return (crc ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const typeBuffer = Buffer.from(type)
  const length = Buffer.alloc(4)
  const crc = Buffer.alloc(4)

  length.writeUInt32BE(data.length)
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])))

  return Buffer.concat([length, typeBuffer, data, crc])
}

function mix(a, b, amount) {
  return Math.round(a + (b - a) * amount)
}

for (let y = 0; y < size; y += 1) {
  const row = y * scanlineLength
  raw[row] = 0

  for (let x = 0; x < size; x += 1) {
    const offset = row + 1 + x * bytesPerPixel
    const dx = x - size / 2
    const dy = y - size / 2
    const distance = Math.sqrt(dx * dx + dy * dy) / (size / 2)
    const gradient = Math.min(1, (x + y) / (size * 1.35))
    const glow = Math.max(0, 1 - distance)
    const panel = x > 106 && x < 406 && y > 106 && y < 406
    const divider = (x > 247 && x < 265 && y > 126 && y < 386) || (y > 247 && y < 265 && x > 126 && x < 386)

    raw[offset] = mix(20, 92, gradient) + Math.round(glow * 42)
    raw[offset + 1] = mix(120, 228, gradient) + Math.round(glow * 18)
    raw[offset + 2] = mix(210, 255, gradient)
    raw[offset + 3] = 255

    if (panel) {
      raw[offset] = Math.min(255, raw[offset] + 28)
      raw[offset + 1] = Math.min(255, raw[offset + 1] + 22)
      raw[offset + 2] = 255
    }

    if (divider) {
      raw[offset] = 255
      raw[offset + 1] = 255
      raw[offset + 2] = 255
    }
  }
}

const header = Buffer.alloc(13)
header.writeUInt32BE(size, 0)
header.writeUInt32BE(size, 4)
header[8] = 8
header[9] = 6
header[10] = 0
header[11] = 0
header[12] = 0

const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk('IHDR', header),
  chunk('IDAT', deflateSync(raw)),
  chunk('IEND', Buffer.alloc(0))
])

writeFileSync(new URL('./icon.png', import.meta.url), png)
