import { AfterViewInit, Component, OnDestroy } from '@angular/core';
import { RouterModule } from '@angular/router';

declare const Chart: any;

@Component({
  selector: 'app-dashboard2',
  standalone: true,
  imports: [RouterModule],
  styleUrl: './dashboard2.css',
  templateUrl: './dashboard2.html',
})
export class Dashboard2 implements AfterViewInit, OnDestroy {
  private charts: any[] = [];

  ngAfterViewInit(): void {
    const { cssVar, areaFill } = (globalThis as any).lteChartTheme;

    // Monthly Recap Report
    this.charts.push(
      new Chart(document.querySelector('#sales-chart'), {
        type: 'line',
        data: {
          labels: ["Jan '23", "Feb '23", "Mar '23", "Apr '23", "May '23", "Jun '23", "Jul '23"],
          datasets: [
            {
              label: 'Digital Goods',
              data: [28, 48, 40, 19, 86, 27, 90],
              borderColor: '#0d6efd',
              backgroundColor: areaFill('#0d6efd'),
              pointBackgroundColor: '#0d6efd',
              fill: true,
              tension: 0.4,
            },
            {
              label: 'Electronics',
              data: [65, 59, 80, 81, 56, 55, 40],
              borderColor: '#20c997',
              backgroundColor: areaFill('#20c997'),
              pointBackgroundColor: '#20c997',
              fill: true,
              tension: 0.4,
            },
          ],
        },
        options: {
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                title: ([item]: any[]) =>
                  `${new Date(2023, item.dataIndex).toLocaleString('en', { month: 'long' })} 2023`,
              },
            },
          },
          scales: { y: { beginAtZero: true } },
        },
      }),
    );

    // Sparkline di tabel Latest Orders
    const dataSparkline: number[][] = [
      [25, 66, 41, 89, 63, 25, 44, 12, 36, 9, 54],
      [12, 56, 21, 39, 73, 45, 64, 52, 36, 59, 44],
      [15, 46, 21, 59, 33, 15, 34, 42, 56, 19, 64],
      [30, 56, 31, 69, 43, 35, 24, 32, 46, 29, 64],
      [20, 76, 51, 79, 53, 35, 54, 22, 36, 49, 64],
      [5, 36, 11, 69, 23, 15, 14, 42, 26, 19, 44],
      [12, 56, 21, 39, 73, 45, 64, 52, 36, 59, 74],
    ];
    dataSparkline.forEach((data, i) => this.sparkline(`#table-sparkline-${i + 1}`, data, cssVar));

    // Browser Usage
    this.charts.push(
      new Chart(document.querySelector('#pie-chart'), {
        type: 'doughnut',
        data: {
          labels: ['Chrome', 'Edge', 'FireFox', 'Safari', 'Opera', 'IE'],
          datasets: [
            {
              label: 'Users',
              data: [700, 500, 400, 600, 300, 100],
              backgroundColor: ['#0d6efd', '#20c997', '#ffc107', '#d63384', '#6f42c1', '#adb5bd'],
            },
          ],
        },
        options: {
          cutout: '65%',
          plugins: { legend: { position: 'right' } },
        },
      }),
    );
  }

  ngOnDestroy(): void {
    this.charts.forEach((c) => c.destroy());
    this.charts = [];
  }

  private sparkline(selector: string, data: number[], cssVar: (n: string, f?: string) => string): void {
    const primary = cssVar('--bs-primary', '#0d6efd');
    this.charts.push(
      new Chart(document.querySelector(selector), {
        type: 'line',
        data: {
          labels: data.map((_, index) => index + 1),
          datasets: [
            {
              data,
              borderColor: primary,
              backgroundColor: primary,
              pointHoverRadius: 3,
            },
          ],
        },
        options: {
          layout: { padding: 3 },
          plugins: {
            legend: { display: false },
            tooltip: { displayColors: false, padding: 6, callbacks: { title: () => '' } },
          },
          scales: { x: { display: false }, y: { display: false } },
        },
      }),
    );
  }
}
