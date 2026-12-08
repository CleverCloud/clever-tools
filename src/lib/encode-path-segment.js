/**
 * Encode a value to put it as one segment in the path of a request, e.g. an ID or a tag.
 *
 * `encodeURIComponent()` alone is not enough: it leaves `.` and `..` as they are, and URL parsers (`new URL()`,
 * `fetch()`) resolve them as path segments, even percent-encoded as `%2e%2e`. `DELETE <resource>/tags/..` would then
 * target `<resource>` itself. Such values are refused.
 * @param {string} value
 * @returns {string} The value encoded with `encodeURIComponent()`, so that `/`, `#` or `?` cannot cut the path
 * @throws {Error} For `.` and `..`, which cannot be sent as a path segment
 */
export function encodePathSegment(value) {
  if (value === '.' || value === '..') {
    throw new Error(`"${value}" cannot be sent in the path of a request: "." and ".." have a special meaning in URLs`);
  }
  return encodeURIComponent(value);
}
