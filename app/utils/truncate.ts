/**
 * Truncates a string to a specified maximum length and appends a suffix
 * when the original text exceeds that length.
 *
 * Handles edge cases such as `null`, `undefined`, non-string input,
 * and invalid length values by returning an empty string.
 *
 * @param text   - The input string to truncate (may be `null` or `undefined`).
 * @param len    - Maximum number of characters to keep, excluding the suffix. Defaults to `12`.
 * @param suffix - String appended to truncated text. Defaults to `'...'`.
 * @returns The truncated string, or an empty string for invalid input.
 *
 * @example
 * truncate('Hello World', 5)        // 'Hello...'
 * truncate('Hi', 10)                // 'Hi'
 * truncate(null)                    // ''
 * truncate('Hello World', 5, '…')   // 'Hello…'
 */
export const truncate = (
    text: string | null | undefined,
    len: number = 12,
    suffix: string = '...'
): string => {
    // Guard: return early for falsy or non-string input.
    if (!text || typeof text !== 'string') return '';

    // Guard: prevent invalid slicing when `len` is zero or negative.
    if (len <= 0) return '';

    // No truncation needed if the text fits within the limit.
    if (text.length <= len) return text;

    // Slice the text to the maximum length and append the suffix.
    return text.slice(0, len) + suffix;
};