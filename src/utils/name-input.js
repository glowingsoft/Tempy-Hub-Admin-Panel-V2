// Names (site names, person names): must start with a letter; after that letters,
// numbers and spaces are allowed — e.g. "Test Site 1" is valid, "12345" is not.

export const LETTER_FIRST_NAME_REGEX = /^\p{L}[\p{L}\d\s]*$/u;

export const isLetterFirstName = (value) => LETTER_FIRST_NAME_REGEX.test((value || '').trim());

// onKeyDown for a name field: blocks number keys until a letter has been typed before the
// cursor, so a name can't start with digits. Pasted text is still checked by validation.
export function blockLeadingDigits(event) {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  if (!/^\d$/.test(event.key)) return;

  const input = event.target;
  const beforeCaret = (input?.value || '').slice(0, input?.selectionStart ?? 0);
  if (!/\p{L}/u.test(beforeCaret)) {
    event.preventDefault();
  }
}
