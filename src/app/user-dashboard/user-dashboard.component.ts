import {
  Component,
  OnInit,
  OnDestroy,
  ViewChild,
  ViewContainerRef,
  ElementRef,
  ComponentRef,
  ChangeDetectorRef,
} from '@angular/core';
import { Subscription } from 'rxjs';

import { User, UserRole } from '../models/user.model';
import { UserService } from '../services/user.service';

@Component({
  selector: 'app-user-dashboard',
  templateUrl: './user-dashboard.component.html',
  styleUrls: ['./user-dashboard.component.css'],
  standalone: false,
})
export class UserDashboardComponent implements OnInit, OnDestroy {
  users: User[] = [];
  filterText = '';
  currentPage = 1;
  readonly pageSize = 5;
  isModalOpen = false;
  isChartLoading = true;

  @ViewChild('pieChartCanvas') pieChartRef!: ElementRef<HTMLCanvasElement>;

  @ViewChild('modalHost', { read: ViewContainerRef }) modalHost!: ViewContainerRef;

  private ChartClass: any = null;
  private chartInstance: any = null;
  private modalRef: ComponentRef<any> | null = null;
  private subscription = new Subscription();

  constructor(
    private userService: UserService,
    private cdr: ChangeDetectorRef,
  ) {}

  get filteredUsers(): User[] {
    const term = this.filterText.trim().toLowerCase();
    if (!term) return this.users;
    return this.users.filter(
      (u) =>
        u.name.toLowerCase().includes(term) ||
        u.email.toLowerCase().includes(term) ||
        u.role.toLowerCase().includes(term),
    );
  }

  get pagedUsers(): User[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredUsers.slice(start, start + this.pageSize);
  }

  get totalPages(): number {
    return Math.ceil(this.filteredUsers.length / this.pageSize);
  }

  get pages(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }


  async ngOnInit(): Promise<void> {
    const { Chart, ArcElement, Tooltip, Legend, PieController } = await import('chart.js');
    Chart.register(ArcElement, Tooltip, Legend, PieController);
    this.ChartClass = Chart;
    this.isChartLoading = false;

    this.cdr.detectChanges();

    this.subscription.add(
      this.userService.users$.subscribe((users) => {
        this.users = users;
        this.renderChart();
      }),
    );
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
    if (this.chartInstance) {
      this.chartInstance.destroy();
    }
  }


  async openModal(): Promise<void> {
    if (this.isModalOpen) return;

    const { UserFormComponent } = await import('./user-form/user-form.component');

    this.modalHost.clear();
    this.modalRef = this.modalHost.createComponent(UserFormComponent);
    this.isModalOpen = true;
    this.cdr.detectChanges();

    this.modalRef.instance.userSubmitted.subscribe((user: User) => {
      this.userService.addUser(user);
      this.closeModal();
    });

    this.modalRef.instance.cancelled.subscribe(() => this.closeModal());
  }

  closeModal(): void {
    this.isModalOpen = false;
    this.modalHost?.clear();
    this.modalRef = null;
    this.cdr.detectChanges();
  }


  onFilterChange(): void {
    this.currentPage = 1;
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  private renderChart(): void {
    if (!this.ChartClass || !this.pieChartRef?.nativeElement) return;

    const count: Record<UserRole, number> = { Admin: 0, Editor: 0, Viewer: 0 };
    this.users.forEach((u) => count[u.role]++);
    const data = [count.Admin, count.Editor, count.Viewer];

    if (this.chartInstance) {
      this.chartInstance.data.datasets[0].data = data;
      this.chartInstance.update();
    } else {
      this.chartInstance = new this.ChartClass(this.pieChartRef.nativeElement, {
        type: 'pie',
        data: {
          labels: ['Admin', 'Editor', 'Viewer'],
          datasets: [
            {
              data,
              backgroundColor: ['#1c4980', '#e07b3a', '#383838'],
              borderColor: ['#ffffff', '#ffffff', '#ffffff'],
              borderWidth: 2,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: true,
          plugins: {
            legend: {
              position: 'bottom',
              labels: {
                color: '#383838',
                font: { size: 13 },
                padding: 16,
              },
            },
            tooltip: {
              callbacks: {
                label: (ctx: any) => `  ${ctx.label}: ${ctx.parsed} user(s)`,
              },
            },
          },
        },
      });
    }
  }
}
