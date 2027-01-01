import { type FightLog, toText } from './log';

/** The address on the development server. `dev-scripts/save-logs.ts` has the same one. */
const ADDRESS = '/__log';
/** Browsers do not send more than this from a page that closes. */
const SMALL = 60_000;

let last: Promise<unknown> = Promise.resolve();

/** Saves a log on the development server. A later call for the same fight replaces the file. */
export function sendLog(log: FightLog): void {
  const body = toText(log.data);
  const send = () =>
    fetch(`${ADDRESS}?id=${log.id}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body,
      keepalive: body.length < SMALL,
      signal: AbortSignal.timeout(5000),
    }).then(({ ok, status }) => {
      if (!ok) throw new Error(`status ${status}`);
    });
  // One after the other, so that an older log never replaces a newer one.
  last = last.then(send).catch((error) => console.warn('The log was not saved:', error));
}
