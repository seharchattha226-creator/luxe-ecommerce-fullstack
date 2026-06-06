/** Popular providers — catch common spelling mistakes before sending OTP */
const KNOWN_DOMAINS = new Set([
  'gmail.com',
  'googlemail.com',
  'yahoo.com',
  'yahoo.co.uk',
  'yahoo.in',
  'hotmail.com',
  'outlook.com',
  'live.com',
  'icloud.com',
  'proton.me',
  'protonmail.com',
  'mail.com',
  'aol.com',
  'msn.com',
  'zoho.com',
  'yandex.com',
  'gmx.com',
  'rediffmail.com',
])

/** Exact typo → correct domain */
const DOMAIN_TYPOS = {
  'gmial.com': 'gmail.com',
  'gmal.com': 'gmail.com',
  'gnail.com': 'gmail.com',
  'gamil.com': 'gmail.com',
  'gmail.con': 'gmail.com',
  'gmail.co': 'gmail.com',
  'gmail.cm': 'gmail.com',
  'gmai.com': 'gmail.com',
  'gmail.comm': 'gmail.com',
  'yaho.com': 'yahoo.com',
  'yahooo.com': 'yahoo.com',
  'yahho.com': 'yahoo.com',
  'yahoo.con': 'yahoo.com',
  'hotmial.com': 'hotmail.com',
  'hotmal.com': 'hotmail.com',
  'hotmail.con': 'hotmail.com',
  'outlok.com': 'outlook.com',
  'outlook.con': 'outlook.com',
  'outllok.com': 'outlook.com',
  'iclould.com': 'icloud.com',
  'icloud.con': 'icloud.com',
}

const levenshtein = (a, b) => {
  const m = a.length
  const n = b.length
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0))
  for (let i = 0; i <= m; i++) dp[i][0] = i
  for (let j = 0; j <= n; j++) dp[0][j] = j
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      )
    }
  }
  return dp[m][n]
}

const findClosestDomain = (domain) => {
  if (KNOWN_DOMAINS.has(domain)) return null

  if (DOMAIN_TYPOS[domain]) return DOMAIN_TYPOS[domain]

  let best = null
  let bestDist = 3

  for (const known of KNOWN_DOMAINS) {
    const dist = levenshtein(domain, known)
    if (dist < bestDist) {
      bestDist = dist
      best = known
    }
  }

  return bestDist <= 2 ? best : null
}

/**
 * Returns corrected full email if domain looks like a typo, else null.
 */
export const suggestEmailCorrection = (email) => {
  const normalized =
    typeof email === 'string' ? email.trim().toLowerCase() : ''
  const at = normalized.lastIndexOf('@')
  if (at < 1) return null

  const local = normalized.slice(0, at)
  const domain = normalized.slice(at + 1)

  if (!domain.includes('.')) return null

  const fixedDomain = findClosestDomain(domain)
  if (!fixedDomain || fixedDomain === domain) return null

  return `${local}@${fixedDomain}`
}

export const getEmailTypoMessage = (email) => {
  const suggestion = suggestEmailCorrection(email)
  if (!suggestion) return null

  return {
    message: `Email spelling looks wrong. Did you mean ${suggestion}?`,
    suggestion,
  }
}
