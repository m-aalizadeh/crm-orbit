import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivityType } from '../../core/models/crm.models';
import { Badge, BadgeTone } from '../../shared/components/badge/badge';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Modal } from '../../shared/components/modal/modal';
import { ActivitiesService } from '../../core/services/activities.service';
import { ContactsService } from '../../core/services/contacts.service';
import { DealsService } from '../../core/services/deals.service';
import { ToastService } from '../../core/services/toast.service';

type StatusFilter = 'all' | 'open' | 'done';

const TYPE_TONE: Record<ActivityType, BadgeTone> = {
  call: 'blue',
  email: 'teal',
  meeting: 'violet',
  note: 'neutral',
  task: 'amber',
};

@Component({
  selector: 'app-activity-list',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, Badge, Modal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './activity-list.html',
  styleUrl: './activity-list.scss',
})
export class ActivityList {
  private readonly fb = inject(FormBuilder);
  private readonly activitiesService = inject(ActivitiesService);
  private readonly contactsService = inject(ContactsService);
  private readonly dealsService = inject(DealsService);
  private readonly toast = inject(ToastService);

  readonly statusFilter = signal<StatusFilter>('open');
  readonly modalOpen = signal(false);

  readonly contacts = this.contactsService.contacts;
  readonly deals = this.dealsService.deals;

  readonly filtered = computed(() => {
    const status = this.statusFilter();
    const list = [...this.activitiesService.activities()].sort((a, b) =>
      a.dueDate.localeCompare(b.dueDate),
    );
    if (status === 'open') return list.filter((a) => !a.done);
    if (status === 'done') return list.filter((a) => a.done);
    return list;
  });

  readonly form = this.fb.nonNullable.group({
    type: ['task' as ActivityType, Validators.required],
    subject: ['', Validators.required],
    contactId: [''],
    dealId: [''],
    dueDate: [new Date().toISOString().slice(0, 10), Validators.required],
  });

  toneFor(type: ActivityType): BadgeTone {
    return TYPE_TONE[type];
  }

  contactName(id: string | null): string {
    return id ? this.contactsService.fullName(id) : '-';
  }

  dealTitle(id: string | null): string {
    if (!id) return '-';
    return this.dealsService.byId(id)?.title ?? '-';
  }

  toggle(id: string): void {
    this.activitiesService.toggleDone(id);
  }

  openAdd(): void {
    this.form.reset({
      type: 'task',
      subject: '',
      contactId: '',
      dealId: '',
      dueDate: new Date().toISOString().slice(0, 10),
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
    this.activitiesService.add({
      ...value,
      contactId: value.contactId || null,
      dealId: value.dealId || null,
    });
    this.toast.success('Activity added.');
    this.closeModal();
  }
}
