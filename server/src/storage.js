import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(here, '../data');
const usersFile = path.join(dataDir, 'users.json');

async function ensureDir() { await fs.mkdir(dataDir, { recursive: true }); }
async function readJson(file, fallback) {
  try { return JSON.parse(await fs.readFile(file, 'utf8')); }
  catch (error) { if (error.code === 'ENOENT') return fallback; throw error; }
}
async function writeJson(file, value) {
  await ensureDir();
  const temp = `${file}.${process.pid}.tmp`;
  await fs.writeFile(temp, JSON.stringify(value, null, 2), { mode: 0o600 });
  await fs.rename(temp, file);
}
export async function findUserByEmail(email) {
  const users = await readJson(usersFile, []);
  return users.find(user => user.email === email) || null;
}
export async function createUser(user) {
  const users = await readJson(usersFile, []);
  users.push(user);
  await writeJson(usersFile, users);
  return user;
}
export async function readUserState(userId, fallback) {
  return readJson(path.join(dataDir, `user-${userId}.json`), fallback);
}
export async function writeUserState(userId, state) {
  return writeJson(path.join(dataDir, `user-${userId}.json`), state);
}
