/**
 * Rebuilds the static site after content changes: listens to ContentChanged,
 * waits for a quiet minute, then asks GitHub Actions to rebuild. No public API.
 */
package fyi.petitlang.portfolio.publish;
