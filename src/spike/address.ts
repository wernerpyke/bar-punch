/**
 * Settings of the test panel in the page address, for example `?panel&left=postal&tick=60`. The same
 * address always shows the same picture. A mistake throws, so that a screenshot never shows
 * something else than it says.
 */

const word = (label: string): string => label.toLowerCase().replaceAll(' ', '-');

/** "Left Character" is `left` in the address. */
export const keyOf = (label: string): string => word(label).split('-')[0] ?? '';

/** The place of the chosen option in a list. Null when the address does not set this list. */
export function chosenIndex(
  address: URLSearchParams,
  label: string,
  names: readonly string[],
): number | null {
  const wanted = address.get(keyOf(label));
  if (wanted === null) return null;
  const index = names.findIndex((name) => word(name) === word(wanted));
  if (index < 0) throw new Error(`${keyOf(label)}=${wanted}: use ${names.map(word).join(', ')}`);
  return index;
}

/** A number within limits. Null when the address does not set it. */
export function chosenNumber(
  address: URLSearchParams,
  label: string,
  min: number,
  max: number,
): number | null {
  const wanted = address.get(keyOf(label));
  if (wanted === null) return null;
  const value = Number(wanted);
  if (wanted === '' || !(value >= min && value <= max)) {
    throw new Error(`${keyOf(label)}=${wanted}: use a number from ${min} to ${max}`);
  }
  return value;
}

/** Finds settings that do not exist, for example with a typing mistake. */
export function checkKeys(address: URLSearchParams, labels: readonly string[]): void {
  const known = labels.map(keyOf);
  for (const key of address.keys()) {
    if (!known.includes(key)) throw new Error(`No setting "${key}". Use ${known.join(', ')}`);
  }
}
