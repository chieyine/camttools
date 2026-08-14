const encoder = new TextEncoder();
const table = new Uint32Array(256);
for (let n = 0; n < 256; n += 1) { let c = n; for (let k = 0; k < 8; k += 1) c = (c & 1) ? 0xedb88320 ^ (c >>> 1) : c >>> 1; table[n] = c >>> 0; }
function crc32(bytes: Uint8Array) { let crc = 0xffffffff; for (const byte of bytes) crc = table[(crc ^ byte) & 0xff]! ^ (crc >>> 8); return (crc ^ 0xffffffff) >>> 0; }
function u16(view: DataView, offset: number, value: number) { view.setUint16(offset, value, true); }
function u32(view: DataView, offset: number, value: number) { view.setUint32(offset, value >>> 0, true); }
export function deterministicZip(files: readonly { readonly name: string; readonly bytes: Uint8Array }[]): Uint8Array {
  const names = files.map(({ name }) => { if (!/^[a-z0-9_[\]][a-z0-9._/\-[\]]*$/i.test(name) || name.includes("..") || name.startsWith("/")) throw new Error(`Unsafe ZIP path: ${name}`); return encoder.encode(name); });
  const localSize = files.reduce((sum, file, index) => sum + 30 + names[index]!.length + file.bytes.length, 0);
  const centralSize = files.reduce((sum, _, index) => sum + 46 + names[index]!.length, 0);
  const output = new Uint8Array(localSize + centralSize + 22); const view = new DataView(output.buffer); let offset = 0; const localOffsets: number[] = [];
  const checksums = files.map(({ bytes }) => crc32(bytes));
  files.forEach((file, index) => { const name = names[index]!; const crc = checksums[index]!; localOffsets.push(offset); u32(view, offset, 0x04034b50); u16(view, offset + 4, 20); u16(view, offset + 6, 0x0800); u16(view, offset + 8, 0); u32(view, offset + 14, crc); u32(view, offset + 18, file.bytes.length); u32(view, offset + 22, file.bytes.length); u16(view, offset + 26, name.length); output.set(name, offset + 30); output.set(file.bytes, offset + 30 + name.length); offset += 30 + name.length + file.bytes.length; });
  const centralOffset = offset;
  files.forEach((file, index) => { const name = names[index]!; u32(view, offset, 0x02014b50); u16(view, offset + 4, 20); u16(view, offset + 6, 20); u16(view, offset + 8, 0x0800); u32(view, offset + 16, checksums[index]!); u32(view, offset + 20, file.bytes.length); u32(view, offset + 24, file.bytes.length); u16(view, offset + 28, name.length); u32(view, offset + 42, localOffsets[index]!); output.set(name, offset + 46); offset += 46 + name.length; });
  u32(view, offset, 0x06054b50); u16(view, offset + 8, files.length); u16(view, offset + 10, files.length); u32(view, offset + 12, centralSize); u32(view, offset + 16, centralOffset); return output;
}
