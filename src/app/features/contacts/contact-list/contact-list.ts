import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Avatar } from '../../../shared/components/avatar/avatar';
import { Badge } from '../../../shared/components/badge/badge';
import { Modal } from '../../../shared/components/modal/modal';
import { ContactForm } from '../contact-form/contact-form';
import { ContactsService } from '../../../core/services/contacts.service';
import { CompaniesService } from '../../../core/services/companies.service';
import { ToastService } from '../../../core/services/toast.service';
import { Contact } from '../../../core/models/crm.models';

@Component({
  selector: 'app-contact-list',
  standalone: true,
  imports: [FormsModule, Avatar, Badge, Modal, ContactForm],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './contact-list.html',
  styleUrl: './contact-list.scss',
})
export class ContactList {
  private readonly contactsServices = inject(ContactsService);
  private readonly companiesServices = inject(CompaniesService);
  private readonly toast = inject(ToastService);

  readonly search = signal('');
  readonly companyFilter = signal('');
  readonly modalOpen = signal(false);
  readonly editingContact = signal<Contact | null>(null);

  readonly companies = this.companiesServices.companies;
  readonly totalCount = this.contactsServices.contactCount;

  readonly filtered = computed(() => {
    const term = this.search().trim().toLocaleLowerCase();
    const companyId = this.companyFilter();
    return this.contactsServices.contacts().filter((c) => {
      const matchesTerm =
        !term ||
        `${c.firstName} ${c.lastName}`.toLocaleLowerCase().includes(term) ||
        c.email.toLocaleLowerCase().includes(term) ||
        c.jobTitle.toLocaleLowerCase().includes(term);
      const matchesCompany = !companyId || c.companyId === companyId;
      return matchesTerm && matchesCompany;
    });
  });

  companyName(id: string): string {
    return this.companiesServices.nameFor(id);
  }

  openAdd(): void {
    this.editingContact.set(null);
    this.modalOpen.set(true);
  }

  openEdit(contact: Contact): void {
    this.editingContact.set(contact);
    this.modalOpen.set(true);
  }

  closeModal(): void {
    this.modalOpen.set(false);
    this.editingContact.set(null);
  }

  handleSave(value: Omit<Contact, 'id' | 'createdAt'>): void {
    const editing = this.editingContact();
    if (editing) {
      this.contactsServices.update(editing.id, value);
      this.toast.success('Contact updated.');
    } else {
      this.contactsServices.add(value);
      this.toast.success('Contact added.');
    }
    this.closeModal();
  }

  remove(contact: Contact): void {
    if (confirm(`Remove ${contact.firstName} ${contact.lastName}?`)) {
      this.contactsServices.remove(contact.id);
      this.toast.show('Contact removed.', 'info');
    }
  }
}
