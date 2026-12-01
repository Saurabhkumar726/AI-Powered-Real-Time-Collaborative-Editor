// src/lib/export.ts

export function exportAsMarkdown(title: string, content: string) {
  const sanitizedTitle = (title || 'Untitled Document').replace(/[^a-zA-Z0-9_-]/g, '_')
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${sanitizedTitle}.md`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function exportAsPlainText(title: string, content: string) {
  const sanitizedTitle = (title || 'Untitled Document').replace(/[^a-zA-Z0-9_-]/g, '_')
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${sanitizedTitle}.txt`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function exportAsPdf() {
  window.print()
}
