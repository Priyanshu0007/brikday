/**
 * Goals and projects start from sample data. These tests restart the app against the real
 * Legend State persistence (only MMKV itself is mocked) to check that saved data wins.
 */

import { mockStorage, mmkvInstance } from '../__mocks__/mmkvMock';
import type { Project, VaultGoal } from '../types';

jest.mock('react-native-mmkv', () => ({
  createMMKV: (_opts?: { id?: string }) => mmkvInstance,
}));

/** Load the slices from scratch, as a cold start does. */
function launch(): { projects: Project[]; goals: VaultGoal[]; remove: (id: string) => void } {
  let result!: ReturnType<typeof launch>;
  jest.isolateModules(() => {
    /* eslint-disable @typescript-eslint/no-require-imports */
    const { blueprintState$ } = require('../slices/blueprintSlice');
    const { vaultState$ } = require('../slices/vaultSlice');
    /* eslint-enable @typescript-eslint/no-require-imports */
    result = {
      projects: blueprintState$.peek(),
      goals: vaultState$.peek(),
      remove: (id) => {
        for (const list$ of [blueprintState$, vaultState$]) {
          const index = list$.peek().findIndex((item: { id: string }) => item.id === id);
          if (index !== -1) list$[index].delete();
        }
      },
    };
  });
  return result;
}

const ids = (items: { id: string }[]) => items.map((item) => item.id);
const flush = () => new Promise((resolve) => setTimeout(resolve, 20));

describe('sample goals and projects', () => {
  beforeEach(() => mockStorage.clear());

  it('are there on the first launch', () => {
    const app = launch();
    expect(ids(app.projects)).toEqual(['p1', 'p2', 'p3', 'p4']);
    expect(ids(app.goals)).toEqual(['v1', 'v2', 'v3']);
  });

  it('stay deleted after a restart', async () => {
    const app = launch();
    app.remove('p2');
    app.remove('v1');
    await flush();

    const restarted = launch();
    expect(ids(restarted.projects)).toEqual(['p1', 'p3', 'p4']);
    expect(ids(restarted.goals)).toEqual(['v2', 'v3']);
  });

  it('stay deleted after a restart when all of them were deleted', async () => {
    const app = launch();
    ['p1', 'p2', 'p3', 'p4', 'v1', 'v2', 'v3'].forEach(app.remove);
    await flush();

    const restarted = launch();
    expect(restarted.projects).toEqual([]);
    expect(restarted.goals).toEqual([]);
  });

  it('do not leak fields into saved items at the same position', () => {
    const saved = [{ id: 'mine', title: 'MINE', target: 10, saved: 0 }];
    mockStorage.set('vaultState', JSON.stringify(saved));
    expect(launch().goals).toEqual(saved);
  });

  it('drops duplicates that earlier versions saved', () => {
    const project = { id: 'p4', title: 'KEPT', category: 'WORK', neglected: true, milestones: [] };
    mockStorage.set('blueprintState', JSON.stringify([project, { ...project, title: 'SAMPLE' }]));
    expect(launch().projects).toEqual([project]);
  });
});
