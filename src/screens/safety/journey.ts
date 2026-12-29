import { scenes, type Scene, type Group } from '@/companion/safety';

type Result = 'safe' | 'pause';
type Page =
  | { kind: 'menu'; selected?: Group }
  | { kind: 'group'; group: Group; selected?: Scene }
  | { kind: 'help' }
  | { kind: 'scene'; scene: Scene; stage: 'message' | 'hint' | Result; selected?: Result; expanded?: boolean };

export type Journey = { page: Page; previous?: Journey; silent?: boolean };
type Action = 'back' | 'menu' | 'help' | 'edit' | 'retry' | 'expand' | 'next' | 'hint' | Result
  | { group: Group } | { start: Scene };

export function initialJourney(help: boolean): Journey {
  return { page: { kind: help ? 'help' : 'menu' } };
}

export function following(scene: Scene) {
  const list = scenes.filter(item => item.group === scene.group);
  return list[list.indexOf(scene) + 1];
}

export function navigate(state: Journey, action: Action): Journey {
  const { page, previous } = state;
  if (action === 'back') return previous ? { ...previous, silent: true } : state;
  if (action === 'menu') return { ...initialJourney(false), silent: true };
  if (action === 'help') return { page: { kind: 'help' }, previous: state };
  if (typeof action === 'object') {
    if ('group' in action) {
      const { group } = action;
      return {
        page: { kind: 'group', group, selected: page.kind === 'scene' ? page.scene : undefined },
        previous: { page: { kind: 'menu', selected: group } },
      };
    }
    return {
      page: { kind: 'scene', scene: action.start, stage: 'message' },
      previous: page.kind === 'group' ? { ...state, page: { ...page, selected: action.start } } : state,
    };
  }
  if (page.kind !== 'scene') return state;
  const { scene, stage } = page;
  if (action === 'expand') return { ...state, page: { ...page, expanded: !page.expanded } };
  if (action === 'next') {
    if (stage !== 'safe') return state;
    const next = following(scene);
    return next ? navigate(state, { start: next }) : navigate(state, 'menu');
  }
  if (action === 'edit' || action === 'retry') {
    // Replace this attempt, including any clue or correction, without stacking retries.
    let origin = state;
    while (origin.previous && origin.page.kind === 'scene' && origin.page.stage !== 'message') {
      origin = origin.previous;
    }
    const selected = action === 'edit' && (stage === 'safe' || stage === 'pause') ? stage : undefined;
    return { page: { kind: 'scene', scene, stage: 'message', selected }, previous: origin.previous, silent: true };
  }
  if (stage !== 'message' && !(action === 'safe' && (stage === 'hint' || stage === 'pause'))) return state;
  return {
    page: { kind: 'scene', scene, stage: action },
    previous: stage === 'message' && action !== 'hint' ? { ...state, page: { ...page, selected: action } } : state,
  };
}

export function narration(page: Page): string {
  if (page.kind === 'help') return 'companion/realFraud';
  if (page.kind === 'menu') return 'safety/rule';
  if (page.kind !== 'scene') return '';
  const path = 'safety/' + page.scene.id;
  if (page.stage === 'message') return path + '/message,' + path + '/choices';
  return (page.stage === 'safe' ? 'safety/safe,' : '') + path + '/lesson';
}
