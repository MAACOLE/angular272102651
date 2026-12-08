import { AfterViewInit, Component, OnDestroy } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';
import { Navbar } from '../navbar/navbar';
import { Sidebar } from '../sidebar/sidebar';
import { Footer } from '../footer/footer';

@Component({
  selector: 'app-admin',
  imports: [Navbar, Sidebar, RouterOutlet, Footer],
  templateUrl: './admin.html',
  styleUrl: './admin.css',
})
export class Admin implements AfterViewInit, OnDestroy {
  private langganan?: Subscription;

  constructor(private router: Router) {}

  ngAfterViewInit(): void {
    // adminlte.js menyiapkan sidebar (termasuk overlay untuk menutupnya di layar kecil)
    // hanya sekali saat halaman dimuat, padahal saat itu Angular belum menggambar
    // sidebar-nya. Dua event ini membuat adminlte.js mengulang inisialisasinya
    // sekarang setelah layout Admin sudah ada di halaman.
    document.dispatchEvent(new Event('turbo:before-render'));
    document.dispatchEvent(new Event('turbo:load'));

    // Di layar kecil, tutup sidebar otomatis setelah pindah halaman
    this.langganan = this.router.events
      .pipe(filter((e) => e instanceof NavigationEnd))
      .subscribe(() => {
        if (window.innerWidth <= 991.98 && document.body.classList.contains('sidebar-open')) {
          document.body.classList.remove('sidebar-open');
          document.body.classList.add('sidebar-collapse');
        }
      });
  }

  ngOnDestroy(): void {
    this.langganan?.unsubscribe();
  }
}
