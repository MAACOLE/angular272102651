import { ChangeDetectorRef, Component, Input, OnDestroy, OnInit } from '@angular/core';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterModule],
  styleUrl: './sidebar.css',
  templateUrl: './sidebar.html',
})
export class Sidebar implements OnInit, OnDestroy {
  @Input() moduleName: string = '';

  private langganan?: Subscription;

  constructor(
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    if (!this.moduleName) {
      this.ikutiUrl(this.router.url);
    }
    this.langganan = this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe((e) => {
        this.ikutiUrl(e.urlAfterRedirects);
        this.cdr.markForCheck();
      });
  }

  ngOnDestroy(): void {
    this.langganan?.unsubscribe();
  }

  private ikutiUrl(url: string): void {
    const path = url.split(/[?#]/)[0];
    this.moduleName = path.split('/').filter(Boolean)[0] ?? '';
  }

  // Tutup sidebar setelah menu diklik
  closeSidebar() {
    document.body.classList.remove('sidebar-open');
    document.body.classList.add('sidebar-collapse');
  }

  classSidebar() {
    if (document.body.classList.contains('sidebar-hidden')) {
      document.body.classList.remove('sidebar-oppen');
      document.body.classList.add('sidebar-collapsed');
    }
  }
}
