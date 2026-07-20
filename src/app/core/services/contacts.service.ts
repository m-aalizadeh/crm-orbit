import { Injectable, computed, signal } from '@angular/core';
import { Contact } from '../models/crm.models';
import { MOCK_CONTACTS } from './mock-data';

@Injectable({ providedIn: 'root' })
export class ContactsService {
  private readonly _contacts = signal<Contact[]>(MOCK_CONTACTS);
  readonly contacts = this._contacts.asReadonly();
  readonly contactCount = computed(() => this._contacts().length);

  byId(id: string): Contact | undefined {
    return this._contacts().find((c) => c.id === id);
  }

  fullName(id: string): string {
    const c = this.byId(id);
    return c ? `${c.firstName} ${c.lastName}` : 'Unknown contact';
  }

  contactsForCompany(companyId: string): Contact[] {
    return this._contacts().filter((c) => c.companyId === companyId);
  }

  add(contact: Omit<Contact, 'id' | 'createdAt'>): void {
    const newContact: Contact = {
      ...contact,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString().slice(0, 10),
    };
    this._contacts.update((list) => [newContact, ...list]);
  }

  update(id: string, changes: Partial<Contact>): void {
    this._contacts.update((list) => list.map((c) => (c.id === id ? { ...c, ...changes } : c)));
  }

  remove(id: string): void {
    this._contacts.update((list) => list.filter((c) => c.id !== id));
  }
}
