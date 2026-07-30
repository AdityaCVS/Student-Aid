/**
 * utils/emailValidator.js
 *
 * Validates that an email belongs to a recognised educational institution.
 * Accepted TLDs: .edu  |  .edu.in  |  .ac.in  (case-insensitive)
 *
 * Used on BOTH backend (security gate) and re-exported for any server-side
 * logic that needs domain info.
 *
 * Examples that PASS:
 *   student@vit.ac.in   ✅
 *   user@mit.edu        ✅
 *   me@iit.edu.in       ✅
 *
 * Examples that FAIL:
 *   user@gmail.com      ❌
 *   test@yahoo.co.in    ❌
 *   bad@school.com      ❌
 */

// Regex breakdown:
//   ^[^\s@]+        — local part: no spaces or @
//   @               — literal @
//   [^\s@]+         — domain name part
//   \.              — literal dot before TLD group
//   (edu|edu\.in|ac\.in)$ — accepted educational TLD suffixes
const COLLEGE_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.(edu|edu\.in|ac\.in)$/i

/**
 * Returns true if the email looks like a valid educational address.
 * @param {string} email
 * @returns {boolean}
 */
function isCollegeEmail(email) {
  if (!email || typeof email !== 'string') return false
  return COLLEGE_EMAIL_REGEX.test(email.trim())
}

/**
 * Extracts the domain portion from an email address.
 * Example: "abc@vit.ac.in" → "vit.ac.in"
 * @param {string} email
 * @returns {string}
 */
function extractDomain(email) {
  return email.split('@')[1]?.toLowerCase() ?? ''
}

module.exports = { isCollegeEmail, extractDomain }
