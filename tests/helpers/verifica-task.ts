import { test, expect } from '@playwright/test';
import type { Priority, TaskTrackerPage } from '../pages/TaskTrackerPage';

export type EtichetaPrioritate = 'Scăzută' | 'Medie' | 'Ridicată';

export interface OptiuniVerificare {
  prioritate?: EtichetaPrioritate;
  finalizat?: boolean;
}

const VALOARE: Record<EtichetaPrioritate, Priority> = {
  Scăzută: 'low',
  Medie: 'medium',
  Ridicată: 'high',
};

export async function verificaTask(
  tracker: TaskTrackerPage,
  nume: string,
  optiuni: OptiuniVerificare = {},
): Promise<void> {
  await test.step(`Verific task-ul „${nume}”`, async () => {
    const rand = tracker.taskRow(nume);
    const titlu = tracker.taskTitle(nume);

    await expect(rand, `Un singur rând „${nume}”`).toHaveCount(1);
    await expect(titlu).toBeVisible();

    if (optiuni.prioritate !== undefined) {
      await expect(rand).toHaveAttribute(
        'data-priority',
        VALOARE[optiuni.prioritate],
      );
      await expect(rand).toContainText(optiuni.prioritate);
    }

    if (optiuni.finalizat === true) {
      await expect(titlu).toContainClass('completed');
    } else if (optiuni.finalizat === false) {
      await expect(titlu).not.toContainClass('completed');
    }
  });
}
