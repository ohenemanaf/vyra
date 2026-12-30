import type { ComponentCategory, DependencyItem } from '@/types/schema';
import type { ResolvedDesignContext } from '@/modules/context-resolver';

function isDependencySatisfied(
  context: ResolvedDesignContext,
  targetCategory: ComponentCategory,
  targetVariantId?: string,
): boolean {
  if (targetCategory === 'navigation') {
    if (!context.navigation) return false;
    return targetVariantId ? context.navigation.definition.id === targetVariantId : true;
  }
  const items = context.components[targetCategory] ?? [];
  if (items.length === 0) return false;
  return targetVariantId ? items.some((i) => i.definition.id === targetVariantId) : true;
}

export function resolveDependencies(context: ResolvedDesignContext): DependencyItem[] {
  const results: DependencyItem[] = [];
  const seen = new Set<string>();

  for (const selected of context.allSelected) {
    const deps = selected.definition.promptSpec.dependencies ?? [];
    for (const dep of deps) {
      const key = `${selected.definition.id}->${dep.targetCategory}:${dep.targetVariantId ?? '*'}`;
      if (seen.has(key)) continue;
      seen.add(key);

      results.push({
        sourceVariantId: selected.definition.id,
        sourceName: selected.definition.name,
        targetCategory: dep.targetCategory,
        targetVariantId: dep.targetVariantId,
        kind: dep.kind,
        reason: dep.reason,
        status: isDependencySatisfied(context, dep.targetCategory, dep.targetVariantId)
          ? 'satisfied'
          : 'missing',
      });
    }
  }

  return results;
}

export function summarizeDependencyWiring(dependencies: DependencyItem[]): string[] {
  const satisfied = dependencies.filter((d) => d.status === 'satisfied');
  if (satisfied.length === 0) return [];

  const uniqueNotes = new Set<string>();
  for (const dep of satisfied) {
    uniqueNotes.add(
      `**${dep.sourceName}** -> **${dep.targetCategory}${dep.targetVariantId ? ` (${dep.targetVariantId})` : ''}**: ${dep.reason}`,
    );
  }
  return Array.from(uniqueNotes);
}
