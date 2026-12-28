import { findRecipe } from '@/recipe';

/** Only urgent help can bypass confirmation of the learner's words. */
export function voiceResult(result: { id?: unknown; heard?: unknown }, confirmed: boolean) {
  if (result.id === 'help') return { kind: 'help' } as const;
  if (!confirmed) {
    if (typeof result.heard !== 'string' || !result.heard.trim()) return { kind: 'unclear' } as const;
    return { kind: 'confirm', heard: result.heard } as const;
  }
  if (result.id === 'safety') return { kind: 'safety' } as const;
  if (typeof result.id !== 'string' || !findRecipe(result.id)) return { kind: 'missing' } as const;
  return { kind: 'lesson', id: result.id } as const;
}
