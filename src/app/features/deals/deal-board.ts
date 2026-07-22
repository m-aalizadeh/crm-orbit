import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Deal, DealStage } from '../../core/models/crm.models';
import {
  CdkDragDrop,
  DragDropModule,
  moveItemInArray,
  transferArrayItem,
} from '@angular/cdk/drag-drop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Modal } from '../../shared/components/modal/modal';
import { DealsService } from '../../core/services/deals.service';
import { ContactsService } from '../../core/services/contacts.service';
import { CompaniesService } from '../../core/services/companies.service';
import { ToastService } from '../../core/services/toast.service';

interface Column {
  stage: DealStage;
  label: string;
  deals: Deal[];
  total: number;
}

@Component({
  selector: 'app-deal-board',
  standalone: true,
  imports: [DragDropModule, ReactiveFormsModule, Modal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './deal-board.html',
  styleUrl: './deal-board.scss',
})
export class DealBoard {
  private readonly fb = inject(FormBuilder);
  private readonly dealsServices = inject(DealsService);
  private readonly contactsServices = inject(ContactsService);
  private readonly companiesService = inject(CompaniesService);
  private readonly toast = inject(ToastService);

  readonly modalOpen = signal(false);
  readonly companies = this.companiesService.companies;
  readonly contacts = this.contactsServices.contacts;

  readonly columns = signal<Column[]>(
    this.dealsServices.board().map((c) => ({ ...c, deals: [...c.deals] })),
  );

  readonly connectedLists = computed(() => this.columns().map((c) => c.stage));

  readonly form = this.fb.nonNullable.group({
    title: ['', Validators.required],
    companyId: ['', Validators.required],
    contactId: ['', Validators.required],
    value: [1000, [Validators.required, Validators.min(1)]],
    probability: [20, [Validators.min(0), Validators.max(100)]],
    expectedCloseDate: [new Date().toISOString().slice(0, 10)],
  });

  contactsFor(companyId: string) {
    return this.contactsServices.contactsForCompany(companyId);
  }

  companyName(id: string): string {
    return this.companiesService.nameFor(id);
  }

  contactName(id: string): string {
    return this.contactsServices.fullName(id);
  }

  formatMoney(value: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(value);
  }
  drop(event: CdkDragDrop<Deal[]>): void {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    }
    const deal = event.previousContainer.data[event.previousIndex];
    transferArrayItem(
      event.previousContainer.data,
      event.container.data,
      event.previousIndex,
      event.currentIndex,
    );
    const newStage = event.container.id as DealStage;
    this.dealsServices.moveStage(deal.id, newStage);
    this.recomputeTotals();
    this.toast.success(`Move "${deal.title}" to ${newStage}`);
  }

  private recomputeTotals(): void {
    this.columns.update((cols) =>
      cols.map((c) => ({ ...c, total: c.deals.reduce((sum, d) => sum + d.value, 0) })),
    );
  }

  openAdd(): void {
    this.form.reset({
      title: '',
      companyId: '',
      contactId: '',
      value: 1000,
      probability: 20,
      expectedCloseDate: new Date().toISOString().slice(0, 10),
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
    this.dealsServices.add({ ...value, stage: 'lead' });
    this.columns.set(this.dealsServices.board().map((c) => ({ ...c, deals: [...c.deals] })));
    this.toast.success('Deal added to Lead.');
    this.closeModal();
  }
}
