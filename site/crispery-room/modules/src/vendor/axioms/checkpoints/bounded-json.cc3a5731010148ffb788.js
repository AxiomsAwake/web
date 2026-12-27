/** Size guard only; callers retain schema validation. Limit counts JavaScript UTF-16 code units. */
export function parseBoundedJSON(text, maxCharacters, message = 'Invalid or oversized JSON.') {
  if (!Number.isSafeInteger(maxCharacters) || maxCharacters < 0) throw new RangeError('Invalid size limit.');
  if (typeof text !== 'string' || text.length > maxCharacters) throw new Error(message);
  return JSON.parse(text);
}
