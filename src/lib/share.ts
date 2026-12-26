export function pageShareBase(href = window.location.href): URL {
  const url = new URL(href)
  url.search = ''
  url.hash = ''
  return url
}

export async function shareOrCopy(url: string, text: string): Promise<'shared' | 'copied' | 'shown'> {
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: 'Agricultorreo', text, url })
      return 'shared'
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return 'shown'
    }
  }
  try {
    await navigator.clipboard.writeText(`${text}\n${url}`)
    return 'copied'
  } catch {
    return 'shown'
  }
}
