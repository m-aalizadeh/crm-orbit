import { Injectable, computed, signal } from '@angular/core';
import { Company } from '../models/crm.models';
import { MOCK_COMPANIES } from './mock-data';

@Injectable({ providedIn: 'root' })
export class CompaniesService {
  private readonly _companies = signal<Company[]>(MOCK_COMPANIES);

  readonly companies = this._companies.asReadonly();

  readonly companyCount = computed(() => this._companies().length);

  byId(id: string): Company | undefined {
    return this._companies().find((c) => c.id === id);
  }

  nameFor(id: string): string {
    return this.byId(id)?.name ?? 'Unknown company';
  }

  add(company: Omit<Company, 'id'>): void {
    const newCompany: Company = { ...company, id: crypto.randomUUID() };
    this._companies.update((list) => [newCompany, ...list]);
  }

  update(id: string, changes: Partial<Company>): void {
    this._companies.update((list) => list.map((c) => (c.id === id ? { ...c, ...changes } : c)));
  }

  remove(id: string): void {
    this._companies.update((list) => list.filter((c) => c.id !== id));
  }
}
