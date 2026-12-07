import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AnalyticsService } from '../../services/analytics.service';

@Component({
  selector: 'app-resumen',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './resumen.component.html',
  styleUrls: ['./resumen.component.scss'],
})
export class ResumenComponent implements OnInit {
  private analytics = inject(AnalyticsService);

  readonly summary = this.analytics.summary;
  readonly loading = this.analytics.loading;

  ngOnInit(): void {
    this.analytics.load(7);
  }

  refresh(): void {
    this.analytics.load(7);
  }

  hourLabel(hour: number): string {
    return `${hour.toString().padStart(2, '0')}:00`;
  }

  maxHourOrders(): number {
    const hours = this.summary()?.peakHours ?? [];
    return Math.max(1, ...hours.map((h) => h.orders));
  }
}
