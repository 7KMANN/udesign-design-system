import zlib from 'node:zlib';

// The top of a PNG, cut on the server (ECH-580): a frame shows a screen's first window, and a full-page
// shot can be 97,000 pixels tall (UDesign Pages' font list), which a phone would download and decode
// whole. Node only, no image library: a non-interlaced PNG's rows are stored in order and each row's
// filter reads only the row above, so the first rows of the inflated data are a picture of their own.

const SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
/** Channels per pixel, by colour type: grey, RGB, palette, grey and alpha, RGBA. */
const CHANNELS: Record<number, number> = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 };

interface Chunk {
  type: string;
  data: Buffer;
}

function chunk(type: string, data: Buffer): Buffer {
  const head = Buffer.alloc(8);
  head.writeUInt32BE(data.length, 0);
  head.write(type, 4, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(zlib.crc32(Buffer.concat([head.subarray(4), data])) >>> 0, 0);
  return Buffer.concat([head, data, crc]);
}

function readChunks(png: Buffer): Chunk[] | null {
  if (png.length < 8 || !png.subarray(0, 8).equals(SIGNATURE)) return null;
  const chunks: Chunk[] = [];
  let at = 8;
  while (at + 12 <= png.length) {
    const length = png.readUInt32BE(at);
    const type = png.toString('ascii', at + 4, at + 8);
    const end = at + 12 + length;
    if (end > png.length) return null;
    chunks.push({ type, data: png.subarray(at + 8, at + 8 + length) });
    at = end;
    if (type === 'IEND') break;
  }
  return chunks;
}

/** The size the header gives, or null when it is not a PNG. */
export function pngSize(png: Buffer): { width: number; height: number } | null {
  if (png.length < 24 || !png.subarray(0, 8).equals(SIGNATURE) || png.toString('ascii', 12, 16) !== 'IHDR') return null;
  return { width: png.readUInt32BE(16), height: png.readUInt32BE(20) };
}

/** Inflates only as much as `need` bytes asks for: a prefix of the stream, doubled until it is enough. */
function inflatePrefix(compressed: Buffer, need: number, total: number): Buffer | null {
  let take = Math.min(compressed.length, Math.ceil((compressed.length * need * 1.5) / total) + 65536);
  for (;;) {
    let out: Buffer;
    try {
      out = zlib.inflateSync(compressed.subarray(0, take), { finishFlush: zlib.constants.Z_SYNC_FLUSH });
    } catch {
      return null;
    }
    if (out.length >= need) return out.subarray(0, need);
    if (take >= compressed.length) return null;
    take = Math.min(compressed.length, take * 2);
  }
}

/**
 * The first `rows` rows of a PNG, as a PNG. null when it cannot be cut here (not a PNG, interlaced, or
 * no taller than that): the caller sends the file whole.
 */
export function cropPngTop(png: Buffer, rows: number): Buffer | null {
  const chunks = readChunks(png);
  if (!chunks || chunks[0]?.type !== 'IHDR' || !Number.isInteger(rows) || rows < 1) return null;
  const header = chunks[0].data;
  const width = header.readUInt32BE(0);
  const height = header.readUInt32BE(4);
  const depth = header[8];
  const colour = header[9];
  const interlace = header[12];
  const channels = CHANNELS[colour];
  if (!channels || interlace !== 0 || rows >= height) return null;
  const rowBytes = Math.ceil((width * channels * depth) / 8) + 1;
  const idat = Buffer.concat(chunks.filter((entry) => entry.type === 'IDAT').map((entry) => entry.data));
  const top = inflatePrefix(idat, rows * rowBytes, height * rowBytes);
  if (!top) return null;

  const newHeader = Buffer.from(header);
  newHeader.writeUInt32BE(rows, 4);
  const firstData = chunks.findIndex((entry) => entry.type === 'IDAT');
  // The chunks before the picture data (palette, transparency, colour space, density) stay; text and
  // anything after the data go.
  const before = chunks.slice(1, firstData).map((entry) => chunk(entry.type, entry.data));
  return Buffer.concat([SIGNATURE, chunk('IHDR', newHeader), ...before, chunk('IDAT', zlib.deflateSync(top, { level: 6 })), chunk('IEND', Buffer.alloc(0))]);
}
