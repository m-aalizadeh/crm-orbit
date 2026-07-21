import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Modal } from '../../shared/components/modal/modal';
import { CompaniesService } from '../../core/services/companies.service';
import { ContactsService } from '../../core/services/contacts.service';
import { DealsService } from '../../core/services/deals.service';
import { ToastService } from '../../core/services/toast.service';
import { Company } from '../../core/models/crm.models';

@Component({
  selector: 'app-company-list',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, Modal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './company-list.html',
  styleUrl: './company-list.scss',
})
export class CompanyList {
  private readonly fb = inject(FormBuilder);
  private readonly companiesService = inject(CompaniesService);
  private readonly contactsService = inject(ContactsService);
  private readonly dealsService = inject(DealsService);
  private readonly toast = inject(ToastService);

  readonly search = signal('');
  readonly modalOpen = signal(false);
  readonly editingCompany = signal<Company | null>(null);

  readonly companies = this.companiesService.companies;

  readonly filtered = computed(() => {
    const term = this.search().trim().toLocaleLowerCase();
    return this.companies().filter(
      (c) =>
        !term ||
        c.name.toLocaleLowerCase().includes(term) ||
        c.industry.toLocaleLowerCase().includes(term),
    );
  });

  readonly form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    industry: ['', Validators.required],
    website: [''],
    size: [1, [Validators.required, Validators.min(1)]],
    city: [''],
  });

  contactCount(companyId: string): number {
    return this.contactsService.contactsForCompany(companyId).length;
  }

  openDealValue(companyId: string): number {
    return this.dealsService
      .deals()
      .filter((d) => d.companyId === companyId && d.stage !== 'won' && d.stage !== 'lost')
      .reduce((sum, d) => sum + d.value, 0);
  }

  formatMoney(value: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(value);
  }

  openAdd(): void {
    this.editingCompany.set(null);
    this.form.reset({ name: '', industry: '', website: '', size: 1, city: '' });
    this.modalOpen.set(true);
  }

  openEdit(company: Company): void {
    this.editingCompany.set(company);
    this.form.setValue({
      name: company.name,
      industry: company.industry,
      website: company.website,
      size: company.size,
      city: company.city,
    });
    this.modalOpen.set(true);
  }

  closeModal(): void {
    this.modalOpen.set(false);
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
    }
    const value = this.form.getRawValue();
    const editing = this.editingCompany();
    if (editing) {
      this.companiesService.update(editing.id, value);
      this.toast.success('Company updated.');
    } else {
      this.companiesService.add(value);
      this.toast.success('Company added.');
    }
    this.closeModal();
  }

  remove(company: Company): void {
    if (confirm(`Remove ${company.name}? This does not delete its contacts or deals.`)) {
      this.companiesService.remove(company.id);
      this.toast.show('Company removed.', 'info');
    }
  }
}
