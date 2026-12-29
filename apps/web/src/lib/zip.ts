/**
 * A zip file, built in the browser with no library.
 *
 * Download all has to hand back one file. Downloading sixty photos one at a
 * time means sixty prompts and a folder of names with no structure left, and
 * the folder structure is what tells the eval runner which state each photo
 * belongs to. Entries are stored rather than deflated: these are JPEGs, which
 * do not compress again, so deflating would cost time and save nothing.
 */

/** CRC-32, which every zip entry carries. The table is built once. */
const table = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[i] = c >>> 0;
  }
  return t;
})();

export function crc32(bytes: Uint8Array<ArrayBuffer>): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) c = (table[(c ^ bytes[i]!) & 0xff] as number) ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

export interface ZipEntry {
  readonly path: string;
  readonly bytes: Uint8Array<ArrayBuffer>;
}

function writeU32(view: DataView, at: number, value: number): void {
  view.setUint32(at, value, true);
}

function writeU16(view: DataView, at: number, value: number): void {
  view.setUint16(at, value, true);
}

/**
 * Builds the zip. Names are stored as UTF-8 with the language encoding flag
 * set, so a path is not mangled by whatever the unzipper guesses.
 */
export function buildZip(entries: readonly ZipEntry[]): Blob {
  const encoder = new TextEncoder();
  const parts: BlobPart[] = [];
  const central: Uint8Array<ArrayBuffer>[] = [];
  let offset = 0;

  for (const entry of entries) {
    const name = encoder.encode(entry.path);
    const crc = crc32(entry.bytes);
    const size = entry.bytes.length;

    const local = new Uint8Array(30 + name.length);
    const lv = new DataView(local.buffer);
    writeU32(lv, 0, 0x04034b50);
    writeU16(lv, 4, 20); // version needed
    writeU16(lv, 6, 0x0800); // names are UTF-8
    writeU16(lv, 8, 0); // stored, not deflated
    writeU16(lv, 10, 0); // time
    writeU16(lv, 12, 0); // date
    writeU32(lv, 14, crc);
    writeU32(lv, 18, size);
    writeU32(lv, 22, size);
    writeU16(lv, 26, name.length);
    writeU16(lv, 28, 0);
    local.set(name, 30);

    parts.push(local, entry.bytes);

    const header = new Uint8Array(46 + name.length);
    const hv = new DataView(header.buffer);
    writeU32(hv, 0, 0x02014b50);
    writeU16(hv, 4, 20); // version made by
    writeU16(hv, 6, 20); // version needed
    writeU16(hv, 8, 0x0800);
    writeU16(hv, 10, 0);
    writeU16(hv, 12, 0);
    writeU16(hv, 14, 0);
    writeU32(hv, 16, crc);
    writeU32(hv, 20, size);
    writeU32(hv, 24, size);
    writeU16(hv, 28, name.length);
    writeU16(hv, 30, 0);
    writeU16(hv, 32, 0);
    writeU16(hv, 34, 0);
    writeU16(hv, 36, 0);
    writeU32(hv, 38, 0);
    writeU32(hv, 42, offset);
    header.set(name, 46);
    central.push(header);

    offset += local.length + size;
  }

  const centralSize = central.reduce((sum, h) => sum + h.length, 0);
  const end = new Uint8Array(22);
  const ev = new DataView(end.buffer);
  writeU32(ev, 0, 0x06054b50);
  writeU16(ev, 4, 0);
  writeU16(ev, 6, 0);
  writeU16(ev, 8, entries.length);
  writeU16(ev, 10, entries.length);
  writeU32(ev, 12, centralSize);
  writeU32(ev, 16, offset);
  writeU16(ev, 20, 0);

  return new Blob([...parts, ...central, end], { type: "application/zip" });
}
