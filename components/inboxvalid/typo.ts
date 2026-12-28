// Finds a small slip in the domain of an email address, like gmial.com, and gives the address with it put right. It
// only knows the big mailbox providers. Real ones that look like slips of each other (mail.com, ymail.com) are in the list
// too, so they aren't "fixed", and short names are never suggested, because one letter away from me.com is somebody else.
const DOMAINS =
  'gmail.com yahoo.com ymail.com outlook.com hotmail.com live.com icloud.com me.com mail.com email.com gmx.com aol.com zoho.com proton.me protonmail.com rediffmail.com yahoo.co.in'.split(
    ' ',
  )

// whether one letter added, dropped, changed or swapped with its neighbour turns a into b
function oneSlip(a: string, b: string) {
  let i = 0
  while (i < a.length && a[i] === b[i]) i++
  const [x, y] = [a.slice(i), b.slice(i)]
  return (
    x.slice(1) === y ||
    x === y.slice(1) ||
    x.slice(1) === y.slice(1) ||
    (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2))
  )
}

export function fix(email: string) {
  const [name, domain] = email.toLowerCase().split('@')
  if (DOMAINS.includes(domain)) return null
  const right = DOMAINS.find((known) => known.length > 8 && oneSlip(domain, known))
  return right ? { name, domain, right } : null
}
