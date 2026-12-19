// The Copy Code button and its compiler check must use the same clipboard text.
/**
 * @param {string} preamble
 * @param {string} body
 */
export function formatExtendedClipboardSource(preamble, body) {
  return preamble ? `${preamble}\n\n${body}` : body;
}
