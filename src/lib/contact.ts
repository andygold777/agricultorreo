export function extractPhoneDigits(phone?: string): string | null {
  if (!phone) return null
  const match = phone.match(/(?:\+?1[\s.-]*)?\(?\d{3}\)?[\s.-]*\d{3}[\s.-]*\d{4}/)
  if (!match) return null
  let digits = match[0].replace(/\D/g, '')
  if (digits.length === 11 && digits.startsWith('1')) digits = digits.slice(1)
  return digits.length === 10 ? digits : null
}

export function telHref(phone?: string): string | null {
  const digits = extractPhoneDigits(phone)
  return digits ? `tel:+1${digits}` : null
}

export function whatsappHref(phone?: string): string | null {
  const digits = extractPhoneDigits(phone)
  return digits ? `https://wa.me/1${digits}` : null
}

export function cleanText(value?: string | null): string | undefined {
  const text = value?.trim()
  return text ? text : undefined
}
