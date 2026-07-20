import { computed, Injectable, signal } from '@angular/core';
import { Activity } from '../models/crm.models';
import { MOCK_ACTIVITIES } from './mock-data';

@Injectable({ providedIn: 'root' })
export class ActivitiesService {
  private readonly _activities = signal<Activity[]>(MOCK_ACTIVITIES);
  readonly activities = this._activities.asReadonly();

  readonly upcoming = computed(() =>
    [...this._activities()]
      .filter((a) => !a.done)
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
  );

  readonly openCount = computed(() => this._activities().filter((a) => !a.done).length);

  activitiesForContact(contactId: string): Activity[] {
    return this._activities().filter((a) => a.contactId === contactId);
  }

  toggleDone(id: string): void {
    this._activities.update((list) => list.map((a) => (a.id === id ? { ...a, done: !a.done } : a)));
  }

  add(activity: Omit<Activity, 'id' | 'createdAt' | 'done'>): void {
    const newActivity: Activity = {
      ...activity,
      id: crypto.randomUUID(),
      done: false,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    this._activities.update((list) => [newActivity, ...list]);
  }

  remove(id: string): void {
    this._activities.update((list) => list.filter((a) => a.id !== id));
  }
}
