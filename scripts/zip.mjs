import { crc32, deflateRawSync } from 'node:zlib'

// Small ZIP archives with no clock, user names, extra fields or platform metadata.
// All names are relative ASCII paths from the checked source tree.
export function zip(entries) {
  const local = []
  const directory = []
  let position = 0
  if (entries.size >= 65535) throw Error('Too many entries')
  for (const [path, content] of entries) {
    if (!/^[a-zA-Z0-9_/-][a-zA-Z0-9._/-]*$/.test(path) || path.startsWith('/') ||
        path.includes('..') || path.length > 255) throw Error('Invalid ZIP path')
    const name = Buffer.from(path)
    const data = Buffer.from(content)
    const compressed = deflateRawSync(data, { level: 9 })
    const header = Buffer.alloc(30)
    header.writeUInt32LE(0x04034b50)
    header.writeUInt16LE(20, 4)
    header.writeUInt16LE(8, 8)
    header.writeUInt16LE(33, 12) // ZIP epoch, 1 January 1980
    header.writeUInt32LE(crc32(data), 14)
    header.writeUInt32LE(compressed.length, 18)
    header.writeUInt32LE(data.length, 22)
    header.writeUInt16LE(name.length, 26)
    local.push(header, name, compressed)

    const entry = Buffer.alloc(46)
    entry.writeUInt32LE(0x02014b50)
    entry.writeUInt16LE(20, 4)
    header.copy(entry, 6, 4)
    entry.writeUInt32LE(position, 42)
    directory.push(entry, name)
    position += header.length + name.length + compressed.length
  }
  const central = Buffer.concat(directory)
  const end = Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50)
  end.writeUInt16LE(entries.size, 8)
  end.writeUInt16LE(entries.size, 10)
  end.writeUInt32LE(central.length, 12)
  end.writeUInt32LE(position, 16)
  return Buffer.concat([...local, central, end])
}
