import { readdir, readFile } from 'node:fs/promises';
const root = new URL('../dist/', import.meta.url);
let inspected = 0;
async function inspect(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = new URL(entry.name + (entry.isDirectory() ? '/' : ''), directory);
    if (entry.isDirectory()) await inspect(file);
    else if (/\.(js|html)$/.test(entry.name)) {
      const content = await readFile(file, 'utf8'); inspected++;
      if (/https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\]):5260/i.test(content)) throw new Error('Production output contains a development API address: ' + entry.name);
    }
  }
}
await inspect(root);
if (inspected === 0) throw new Error('No production output found for API address verification.');
process.stdout.write(`Verified ${inspected} built files: no development API address.\n`);
