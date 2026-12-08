import { AfterViewInit, Component, OnDestroy, Renderer2, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { RouterLink } from '@angular/router';

declare const Tabulator: any;
declare const bootstrap: any;

interface Pesan {
  tipe: 'success' | 'danger' | 'warning';
  teks: string;
}

// Data dari API bisa berisi teks bebas, jadi hasil formatter HTML harus di-escape
const esc = (nilai: unknown): string =>
  String(nilai ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string,
  );

@Component({
  imports: [RouterLink],
  selector: 'app-mahasiswa',
  styleUrl: './mahasiswa.css',
  templateUrl: './mahasiswa.html',
})
export class Mahasiswa implements AfterViewInit, OnDestroy {
  private readonly baseUrl = 'https://stmikpontianak.cloud/011100862';

  tabel: any;
  mahasiswa: any[] = [];

  // signal dipakai supaya tampilan ikut berubah (aplikasi ini zoneless)
  pesan = signal<Pesan | null>(null);
  sedangMenyimpan = signal(false);

  constructor(
    private http: HttpClient,
    private renderer: Renderer2,
  ) {}

  ngAfterViewInit(): void {
    // Ciutkan sidebar saat halaman Mahasiswa dibuka, seperti contoh dosen
    this.renderer.removeClass(document.body, 'sidebar-open');
    this.renderer.addClass(document.body, 'sidebar-collapse');

    this.bindMahasiswa();
  }

  ngOnDestroy(): void {
    this.tabel?.destroy?.();
  }

  bindMahasiswa(): void {
    this.http.get<any[]>(`${this.baseUrl}/tampilMahasiswa.php`).subscribe({
      next: (data) => {
        // Kolom gabungan dibuat di sini supaya juga terbaca saat baris dibuka di layar kecil
        this.mahasiswa = data.map((d) => ({ ...d, TempatTanggalLahir: `${d.TempatLahir}, ${d.TanggalLahir}` }));
        if (this.tabel) {
          this.tabel.replaceData(this.mahasiswa);
        } else {
          this.buatTabel();
        }
      },
      error: () =>
        this.pesan.set({ tipe: 'danger', teks: 'Data mahasiswa gagal dimuat dari server.' }),
    });
  }

  private buatTabel(): void {
    // Semua kolom teks lewat esc() supaya data dari API aman dipakai sebagai HTML
    const teks = (cell: any) => esc(cell.getValue());
    // Di HP (< 768px) semua kolom selain NIM dipaksa masuk ke detail baris, seperti kode dosen
    const isMobile = window.innerWidth < 768;
    const lebar = (desktop: number) => (isMobile ? 9999 : desktop);

    this.tabel = new Tabulator('#tabulator-mahasiswa', {
      data: this.mahasiswa,
      layout: 'fitColumns',
      // Di layar kecil hanya kolom NIM yang tampil, sisanya masuk ke detail baris
      responsiveLayout: 'collapse',
      responsiveLayoutCollapseStartOpen: false,
      responsiveLayoutCollapseFormatter: (data: { title: string; value: string }[]) => {
        const tabelDetail = document.createElement('table');
        tabelDetail.className = 'table table-sm table-borderless mb-0 detail-mahasiswa';
        data.forEach((item) => {
          const baris = tabelDetail.insertRow();
          const label = baris.insertCell();
          label.className = 'fw-bold';
          label.textContent = item.title;
          const isi = baris.insertCell();
          isi.innerHTML = `: ${item.value ?? ''}`;
        });
        return tabelDetail;
      },
      pagination: true,
      paginationElement: document.getElementById('paginasiMahasiswa'),
      paginationSize: 10,
      paginationButtonCount: 3,
      columns: [
        {
          formatter: 'responsiveCollapse',
          width: 44,
          minWidth: 44,
          hozAlign: 'center',
          resizable: false,
          headerSort: false,
          download: false,
          visible: isMobile, // di desktop ikon expand disembunyikan
        },
        { title: 'NIM', field: 'NIM', responsive: 0, minWidth: 110, formatter: teks },
        { title: 'Nama', field: 'Nama', responsive: 1, minWidth: lebar(150), formatter: teks },
        {
          title: 'Jenis Kelamin',
          field: 'JenisKelamin',
          responsive: 2,
          minWidth: lebar(130),
          formatter: (cell: any) => {
            const nilai = String(cell.getValue() ?? '');
            const perempuan = nilai.toLowerCase().startsWith('perempuan');
            const ikon = perempuan
              ? '<i class="bi bi-gender-female text-danger"></i>'
              : '<i class="bi bi-gender-male text-primary"></i>';
            return `${esc(nilai)} ${ikon}`;
          },
        },
        {
          title: 'Tempat, Tgl Lahir',
          field: 'TempatTanggalLahir',
          responsive: 3,
          minWidth: lebar(170),
          formatter: teks,
        },
        { title: 'JP', field: 'JP', responsive: 4, minWidth: lebar(80), formatter: teks },
        { title: 'Alamat', field: 'Alamat', responsive: 5, minWidth: lebar(180), formatter: teks },
        { title: 'Status', field: 'StatusNikah', responsive: 6, minWidth: lebar(110), formatter: teks },
        { title: 'Tahun Masuk', field: 'TahunMasuk', responsive: 7, minWidth: lebar(110), formatter: teks },
      ],
    });

    // Tombol paginasi dibuat Tabulator, samakan gayanya dengan tombol Bootstrap
    this.tabel.on('renderComplete', () => {
      document
        .querySelectorAll('#paginasiMahasiswa button')
        .forEach((tombol) => tombol.classList.add('btn', 'btn-sm', 'btn-outline-secondary'));
    });
  }

  // Pencarian ke semua kolom, seperti kotak Search bawaan DataTables
  filterBaris(nilai: string): void {
    if (!this.tabel) return;
    const kata = nilai.trim().toLowerCase();
    if (!kata) {
      this.tabel.clearFilter();
      return;
    }
    this.tabel.setFilter((d: any) =>
      [d.NIM, d.Nama, d.JenisKelamin, d.TempatLahir, d.TanggalLahir, d.JP, d.StatusNikah, d.TahunMasuk, d.Alamat].some(
        (v) => String(v ?? '').toLowerCase().includes(kata),
      ),
    );
  }

  ubahUkuran(jumlah: string): void {
    this.tabel?.setPageSize(Number(jumlah));
  }

  // Kirim data baru ke tambahMahasiswa.php, sama seperti postRecord() di contoh dosen
  simpan(event: Event): void {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    const f = new FormData(form);
    const ambil = (nama: string) => String(f.get(nama) ?? '').trim();

    // "required" masih meloloskan isian spasi saja, jadi dicek lagi setelah trim()
    const wajib = ['nim', 'nama', 'tempatLahir', 'tanggalLahir', 'alamat', 'tahunMasuk'];
    if (wajib.some((nama) => !ambil(nama))) {
      alert('Semua data wajib diisi!');
      return;
    }

    const params = new HttpParams()
      .set('alamat', ambil('alamat'))
      .set('jenisKelamin', ambil('jenisKelamin'))
      .set('jp', ambil('jp'))
      .set('nama', ambil('nama'))
      .set('nim', ambil('nim'))
      .set('statusPernikahan', ambil('statusPernikahan'))
      .set('tahunMasuk', ambil('tahunMasuk'))
      .set('tanggalLahir', ambil('tanggalLahir'))
      .set('tempatLahir', ambil('tempatLahir'));

    this.sedangMenyimpan.set(true);
    this.pesan.set(null);

    this.http.get<any>(`${this.baseUrl}/tambahMahasiswa.php`, { params }).subscribe({
      next: (res) => {
        this.sedangMenyimpan.set(false);
        alert(`${res?.status} --> ${res?.message}`);
        form.reset();
        const el = document.getElementById('tambahModal');
        if (el) bootstrap.Modal.getOrCreateInstance(el).hide();
        this.bindMahasiswa();
      },
      error: () => {
        this.sedangMenyimpan.set(false);
        alert('Data gagal dikirim ke server.');
      },
    });
  }

  tutupPesan(): void {
    this.pesan.set(null);
  }

  exportCsv(): void {
    this.tabel?.download('csv', 'mahasiswa.csv');
  }

  exportJson(): void {
    this.tabel?.download('json', 'mahasiswa.json');
  }

  cetak(): void {
    this.tabel?.print(false, true);
  }
}
