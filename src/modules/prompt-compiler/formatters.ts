export function stripMarkdownToPlainText(markdown: string): string {
  return markdown
    .replace(/^#{1,6}\s+(.*)$/gm, (_m, title: string) => title.toUpperCase())
    .replace(/```[a-zA-Z]*\n([\s\S]*?)```/g, '$1')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^\|[-:\s|]+\|$/gm, '')
    .replace(/^\|(.*)\|$/gm, (_m, row: string) =>
      row
        .split('|')
        .map((c) => c.trim())
        .filter(Boolean)
        .join('  |  '),
    )
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function countWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).length;
}

export function estimateTokens(text: string): number {
  const chars = text.trim().length;
  if (!chars) return 0;
  return Math.ceil(chars / 4);
}
