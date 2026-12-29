import { type Page, type Locator } from '@playwright/test';
import { TaskTrackerPage } from './TaskTrackerPage';

// Clase derivate pentru exercițiile 2.10 (TaskTrackerPage rămâne neatinsă)
export class TrackerCuRaport extends TaskTrackerPage {
  readonly reportLink: Locator;

  constructor(page: Page) {
    super(page);
    this.reportLink = page.getByRole('link', { name: 'Raport' });
  }
}

export class TrackerCuGolire extends TaskTrackerPage {
  async clearInput() {
    await this.taskInput.fill('');
  }
}

export class TrackerCuBifa extends TaskTrackerPage {
  taskCheckbox(name: string): Locator {
    return this.taskRow(name).getByRole('checkbox');
  }
}
