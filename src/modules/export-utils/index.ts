export function sanitizeFilename(name: string): string {
  const cleaned = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'vyra-spec';
}

function triggerBlobDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadMarkdown(baseName: string, content: string): void {
  triggerBlobDownload(`${sanitizeFilename(baseName)}.md`, content, 'text/markdown');
}

export function downloadPlainText(baseName: string, content: string): void {
  triggerBlobDownload(`${sanitizeFilename(baseName)}.txt`, content, 'text/plain');
}

export function downloadJsonConfig(baseName: string, data: unknown): void {
  triggerBlobDownload(
    `${sanitizeFilename(baseName)}.json`,
    JSON.stringify(data, null, 2),
    'application/json',
  );
}

export function downloadNamedFile(
  filename: string,
  content: string,
  mimeType = 'text/plain',
): void {
  triggerBlobDownload(filename, content, mimeType);
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to legacy textarea copy
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', 'true');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
