import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';
import { Router, RouterLink } from '@angular/router';
import { Badge } from '../../shared/components/badge/badge';
import { StatCard } from '../../shared/components/stat-card/stat-card';
import { ContactsService } from '../../core/services/contacts.service';
import { CompaniesService } from '../../core/services/companies.service';
import { DealsService } from '../../core/services/deals.service';
import { ActivitiesService } from '../../core/services/activities.service';

const SATEG_COLORS: Record<string, string> = {
  lead: '#8b93a7',
  qualified: '#4e7fe8',
  proposal: '#e8a33d',
  negotiation: '#b36bd4',
  won: '#0e9f86',
  lost: '#d64550',
};

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, Badge, StatCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  private readonly contactsService = inject(ContactsService);
  private readonly companiesService = inject(CompaniesService);
  private readonly dealsService = inject(DealsService);
  private readonly activitiesService = inject(ActivitiesService);

  readonly contactCount = this.contactsService.contactCount;
  readonly companyCount = this.companiesService.companyCount;
  readonly openPipelineValue = this.dealsService.openPipelineValue;
  readonly openDealCount = this.dealsService.openDealCount;
  readonly openTaskCount = this.activitiesService.openCount;
  readonly upcoming = this.activitiesService.upcoming;

  readonly contactsFor = (id: string) => this.contactsService.fullName(id);
  readonly companyFor = (id: string) => this.companiesService.nameFor(id);

  readonly stageFlow = computed(() => {
    const board = this.dealsService.board();
    const relevant = board.filter((b) => b.stage !== 'won' && b.stage !== 'lost');
    const grandTotal = relevant.reduce((sum, b) => sum + b.total, 0) || 1;
    let cursor = 0;
    return relevant.map((b) => {
      const widthPct = (b.total / grandTotal) * 100;
      const seg = { ...b, widthPct, xPct: cursor, color: SATEG_COLORS[b.stage] };
      cursor += widthPct;
      return seg;
    });
  });

  formatMoney(value: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(value);
  }

  daysUntil(dateStr: string): string {
    const diff = Math.ceil((new Date(dateStr).getTime() - Date.now()) / 86_400_000);
    if (diff < 0) return `${Math.abs(diff)}d overdue`;
    if (diff === 0) return 'Today';
    if (diff === 1) return 'Tomorrow';
    return `In ${diff}d`;
  }
}
