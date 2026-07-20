import { computed, Injectable, signal } from '@angular/core';
import { Deal, DEAL_STAGES, DealStage } from '../models/crm.models';
import { MOCK_DEALS } from './mock-data';

@Injectable({ providedIn: 'root' })
export class DealsService {
  private readonly _deals = signal<Deal[]>(MOCK_DEALS);
  readonly deals = this._deals.asReadonly();

  readonly board = computed(() => {
    const list = this._deals();
    return DEAL_STAGES.map((stage) => ({
      stage: stage.id,
      label: stage.label,
      deals: list.filter((d) => d.stage === stage.id),
      total: list.filter((d) => d.stage === stage.id).reduce((sum, d) => sum + d.value, 0),
    }));
  });

  readonly openPipelineValue = computed(() =>
    this._deals()
      .filter((d) => d.stage !== 'won' && d.stage !== 'lost')
      .reduce((sum, d) => sum + d.value, 0),
  );

  readonly openDealCount = computed(
    () => this._deals().filter((d) => d.stage !== 'won' && d.stage !== 'lost').length,
  );

  readonly wonValue = computed(() =>
    this._deals()
      .filter((d) => d.stage === 'won')
      .reduce((sum, d) => sum + d.value, 0),
  );

  byId(id: string): Deal | undefined {
    return this._deals().find((d) => d.id === id);
  }

  dealsForContact(contactId: string): Deal[] {
    return this._deals().filter((d) => d.contactId === contactId);
  }

  moveStage(id: string, stage: DealStage): void {
    this._deals.update((list) => list.map((d) => (d.id === id ? { ...d, stage } : d)));
  }

  add(deal: Omit<Deal, 'id' | 'createdAt'>): void {
    const newDeal: Deal = {
      ...deal,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString().slice(0, 10),
    };
    this._deals.update((list) => [newDeal, ...list]);
  }

  update(id: string, changes: Partial<Deal>): void {
    this._deals.update((list) => list.map((d) => (d.id === id ? { ...d, ...changes } : d)));
  }

  remove(id: string): void {
    this._deals.update((list) => list.filter((d) => d.id !== id));
  }
}
