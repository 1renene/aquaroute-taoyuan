#!/usr/bin/env node
/**
 * 檢查 24 個策展站點的 officialUrl。
 * 用法：node scripts/check-official-links.mjs
 *
 * 這個腳本不會替網址補路徑，也不會把名稱送進搜尋引擎；只檢查 data.js
 * 已明確標記的官方連結。沒有確定網址的站點會列為 NOT_SET。
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const root = path.resolve(new URL('.', import.meta.url).pathname, '..');
const dataPath = path.join(root, 'web', 'data.js');
const source = fs.readFileSync(dataPath, 'utf8');
const context = {};
vm.createContext(context);
vm.runInContext(`${source}\n;globalThis.__AQUAROUTE__ = { SPOTS };`, context, { filename: dataPath });

const spots = context.__AQUAROUTE__.SPOTS.filter(spot => spot.isCurated);
const timeoutMs = 12000;
const execFileAsync = promisify(execFile);

async function check(spot) {
  if (!spot.officialUrl) {
    return { spot, status: 'NOT_SET', finalUrl: '' };
  }

  try {
    const { stdout } = await execFileAsync('curl', [
      '-L', '--max-time', String(Math.ceil(timeoutMs / 1000)), '-sS',
      '-o', '/dev/null', '-w', '%{http_code}\t%{url_effective}', spot.officialUrl
    ], { maxBuffer: 1024 * 1024 });
    const [status, finalUrl] = stdout.trim().split('\t');
    return { spot, status: status || '000', finalUrl: finalUrl || '' };
  } catch (error) {
    const detail = error.code === 'ETIMEDOUT' ? 'TIMEOUT' : `ERROR:${error.code || error.name}:${String(error.message || '').replace(/\s+/g, ' ').slice(0, 100)}`;
    return { spot, status: detail, finalUrl: '' };
  }
}

const results = [];
for (let i = 0; i < spots.length; i += 4) {
  results.push(...await Promise.all(spots.slice(i, i + 4).map(check)));
}

console.log('status\tid\tname\tofficialUrl\tfinalUrl');
for (const { spot, status, finalUrl } of results) {
  console.log(`${status}\t${spot.id}\t${spot.name}\t${spot.officialUrl || '—'}\t${finalUrl || '—'}`);
}

const unresolved = results.filter(result => result.status === 'NOT_SET' || result.status.startsWith('ERROR') || result.status === 'TIMEOUT');
console.log(`\nchecked=${results.length} unresolved=${unresolved.length}`);
process.exitCode = results.some(result => !/^2\d\d$/.test(result.status) && result.status !== 'NOT_SET') ? 1 : 0;
