import { ChangeDetectionStrategy, Component, effect, inject, input, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CompaniesService } from '../../../core/services/companies.service';
import { Contact } from '../../../core/models/crm.models';

@Component({
  selector: 'app-contact-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './contact-form.html',
})
export class ContactForm {
  private readonly fb = inject(FormBuilder);
  readonly companiesService = inject(CompaniesService);

  readonly editing = input<Contact | null>(null);
  readonly save = output<Omit<Contact, 'id' | 'createdAt'>>();
  readonly cancel = output<void>();

  readonly companies = this.companiesService.companies;

  readonly form = this.fb.nonNullable.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', Validators.required],
    phone: [''],
    jobTitle: [''],
    companyId: ['', Validators.required],
    tags: [''],
  });

  constructor() {
    effect(() => {
      const contact = this.editing();
      if (contact) {
        this.form.setValue({
          firstName: contact.firstName,
          lastName: contact.lastName,
          email: contact.email,
          phone: contact.phone,
          jobTitle: contact.jobTitle,
          companyId: contact.companyId,
          tags: contact.tags.join(', '),
        });
      }
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
    }
    const raw = this.form.getRawValue();
    this.save.emit({
      ...raw,
      tags: raw.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    });
  }
}
