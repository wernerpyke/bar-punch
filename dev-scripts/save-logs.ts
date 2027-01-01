// A Vite plugin. It saves the log of each fight in logs/, which git ignores (adr-t14). It is only in
// the development server, and not in the build.
import { mkdir, writeFile } from 'node:fs/promises';
import type { IncomingMessage } from 'node:http';
import { join } from 'node:path';
import type { Plugin } from 'vite';

/** The same address as in src/log/send.ts. */
const ADDRESS = '/__log';
/** In bytes. An hour of play is far below this. */
const LARGEST = 5_000_000;

async function read(request: IncomingMessage): Promise<string> {
  const parts: Buffer[] = [];
  let size = 0;
  for await (const part of request) {
    size += part.length;
    if (size > LARGEST) throw new Error('The log is too large');
    parts.push(part);
  }
  return Buffer.concat(parts).toString('utf8');
}

export const saveLogs = (): Plugin => ({
  name: 'save-logs',
  apply: 'serve',
  configureServer(server) {
    const folder = process.env.LOGS_FOLDER ?? join(server.config.root, 'logs');
    server.middlewares.use(ADDRESS, async (request, response) => {
      const answer = (status: number) => {
        response.statusCode = status;
        response.end();
      };
      const id = new URL(request.url ?? '', 'http://localhost').searchParams.get('id') ?? '';
      // The id becomes a file name, and anybody on the network can send one.
      const isJson = request.headers['content-type'] === 'application/json';
      if (request.method !== 'POST' || !isJson || !/^[\w-]{1,80}$/.test(id)) return answer(400);
      try {
        const text = await read(request);
        JSON.parse(text);
        await mkdir(folder, { recursive: true });
        await writeFile(join(folder, `${id}.json`), text);
        answer(204);
      } catch (error) {
        server.config.logger.error(`Log ${id}: ${error}`);
        answer(400);
      }
    });
  },
});
