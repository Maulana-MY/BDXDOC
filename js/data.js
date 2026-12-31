window.BDX_DATA = {
  roles: {
    'Document Controller': {
      user: 'Nadia Kusuma',
      initials: 'NK',
      empId: 'EMP-18821',
      dept: 'IT Ops',
      subtitle: 'IT Ops · Document Controller'
    },
    'Administrator': {
      user: 'Budi Santoso',
      initials: 'BS',
      empId: 'EMP-10002',
      dept: 'IT',
      subtitle: 'IT · Administrator'
    },
    'Auditor': {
      user: 'Nadia Kusuma',
      initials: 'NK',
      empId: 'EMP-18821',
      dept: 'Security',
      subtitle: 'Security · Auditor'
    },
    'Employee': {
      user: 'Raka Pratama',
      initials: 'RP',
      empId: 'EMP-20418',
      dept: 'IT',
      subtitle: 'IT · Employee'
    }
  },

  documents: [
    {
      id: 'DC-SOP-IT-001',
      title: 'Prosedur Backup Server',
      type: 'SOP',
      dept: 'IT',
      version: 'v2.1',
      classification: 'Internal',
      status: 'Active',
      controlledCopy: true,
      owner: 'Raka Pratama',
      updated: '12 Jan 2026',
      effectiveDate: '12 Jan 2026',
      nextReview: '12 Jan 2027',
      expiryBadge: 'H-14',
      expiryDate: '04 Jan 2027',
      tags: ['backup', 'server', 'infrastruktur', 'tier-3'],
      changeSummary: 'Penambahan langkah verifikasi integritas snapshot harian serta pembaruan jadwal retensi backup offsite menjadi 90 hari.',
      pages: 4,
      fileName: 'DC-SOP-IT-001_v2.1.pdf',
      content: {
        subtitle: 'Prosedur Backup Server Produksi',
        tujuan: 'Menetapkan standar operasional pencadangan data (backup) harian, mingguan, dan bulanan untuk seluruh server produksi di fasilitas data center guna menjamin pemulihan layanan sesuai target RPO/RTO.',
        lingkup: 'Berlaku bagi seluruh administrator sistem IT, operator NOC, dan tim infrastruktur yang mengelola server virtualisasi, basis data inti, serta penyimpanan SAN.',
        steps: [
          'Pastikan jadwal snapshot otomatis berjalan pukul 01:00 WIB pada klaster produksi.',
          'Verifikasi status replikasi offsite ke lokasi DRC selesai sebelum pukul 05:00 WIB.',
          'Catat setiap anomali atau kegagalan job pada tiket insiden prioritas tinggi dan lakukan backup ulang manual.'
        ]
      },
      versions: [
        { ver: 'v2.1', status: 'Active', date: '12 Jan 2026', author: 'Raka Pratama', note: 'Verifikasi checksum otomatis & retensi 90 hari' },
        { ver: 'v2.0', status: 'Obsolete', date: '14 Jun 2025', author: 'Raka Pratama', note: 'Penyesuaian jadwal replikasi DRC' },
        { ver: 'v1.0', status: 'Obsolete', date: '03 Feb 2024', author: 'Siti Rahmawati', note: 'Rilis awal prosedur backup' }
      ],
      comments: [
        { author: 'Siti Rahmawati', role: 'Document Controller', time: '11 Jan 2026 · 14:20', text: 'Format penomoran dan lampiran RPO/RTO sudah sesuai standar Tier-III.' },
        { author: 'Budi Santoso', role: 'Approver', time: '12 Jan 2026 · 09:05', text: 'Disetujui untuk publikasi sebagai Controlled Copy.' }
      ]
    },
    {
      id: 'DC-SOP-IT-042',
      title: 'Prosedur Failover Core Switch Tier-III',
      type: 'SOP',
      dept: 'IT',
      version: 'v3.2',
      classification: 'Confidential',
      status: 'Active',
      controlledCopy: true,
      owner: 'Raka Pratama',
      updated: '14 Des 2026',
      effectiveDate: '14 Des 2026',
      nextReview: '14 Des 2027',
      tags: ['network', 'switch', 'failover', 'tier-3'],
      changeSummary: 'Pembaruan skenario VRRP failover dan validasi BGP graceful restart.',
      pages: 6,
      fileName: 'DC-SOP-IT-042_v3.2.pdf',
      content: {
        subtitle: 'Prosedur Failover Core Switch Tier-III',
        tujuan: 'Mengatur langkah pengalihan jalur core switch utama ke jalur cadangan tanpa menyebabkan downtime layanan pelanggan.',
        lingkup: 'Tim Network Engineering, NOC Tier-2, dan Operation Duty Manager.',
        steps: [
          'Periksa kesehatan link uplink dan status BGP peer pada Core-SW-01 dan Core-SW-02.',
          'Aktifkan maintenance mode pada NMS sebelum memulai drain traffic.',
          'Validasi konvergensi routing dan paket loss < 0.01% dalam 120 detik.'
        ]
      }
    },
    {
      id: 'DC-MOP-NET-019',
      title: 'Migrasi VLAN Kolokasi Hall-B ke Spine-Leaf',
      type: 'MOP',
      dept: 'Network',
      version: 'v1.0',
      classification: 'Highly Confidential',
      status: 'Under Review',
      controlledCopy: false,
      owner: 'Dimas Wijaya',
      updated: '18 Des 2026',
      effectiveDate: 'Menunggu Persetujuan',
      nextReview: '—',
      tags: ['vlan', 'spine-leaf', 'hall-b', 'migrasi'],
      changeSummary: 'Rilis awal MOP migrasi segmentasi VLAN Hall-B dengan rollback window 15 menit.',
      pages: 8,
      fileName: 'DC-MOP-NET-019_v1.0_review.pdf',
      content: {
        subtitle: 'Migrasi VLAN Kolokasi Hall-B ke Arsitektur Spine-Leaf',
        tujuan: 'Memindahkan workload jaringan Hall-B dari topologi legacy aggregation ke fabric EVPN-VXLAN.',
        lingkup: 'Rack baris B01–B18 dan leaf switch L2-HB-01 hingga L2-HB-04.',
        steps: [
          'Backup konfigurasi running-config seluruh switch terdampak.',
          'Terapkan pre-check tabel MAC & ARP sebelum cutover.',
          'Eksekusi migrasi per-rack dengan verifikasi konektivitas gateway.'
        ]
      }
    },
    {
      id: 'DC-RBK-SEC-007',
      title: 'Runbook Respons Insiden DDoS Volumetrik',
      type: 'Runbook',
      dept: 'Security',
      version: 'v2.4',
      classification: 'Strictly Confidential',
      status: 'Active',
      controlledCopy: true,
      owner: 'Siti Rahmawati',
      updated: '11 Des 2026',
      effectiveDate: '11 Des 2026',
      nextReview: '20 Jan 2027',
      expiryBadge: 'H-30',
      expiryDate: '20 Jan 2027',
      tags: ['ddos', 'soc', 'mitigasi', 'bgp-flowspec'],
      changeSummary: 'Integrasi threshold mitigasi otomatis scrubbing center Jakarta-DC01.',
      pages: 5,
      fileName: 'DC-RBK-SEC-007_v2.4.pdf',
      content: {
        subtitle: 'Runbook Mitigasi Serangan DDoS Volumetrik',
        tujuan: 'Memberikan panduan cepat bagi analis SOC dalam menangani serangan volumetrik > 40 Gbps.',
        lingkup: 'SOC Analyst, Network Security Engineer, dan Upstream Carrier Liaison.',
        steps: [
          'Identifikasi prefix target melalui telemetry NetFlow/sFlow dalam < 3 menit.',
          'Aktifkan BGP Flowspec dan alihkan trafik ke scrubbing appliance.',
          'Dokumentasikan IOC dan kirim laporan pasca-insiden ke CISO dalam 24 jam.'
        ]
      }
    },
    {
      id: 'DC-POL-IT-003',
      title: 'Kebijakan Penggunaan Perangkat',
      type: 'Kebijakan',
      dept: 'IT',
      version: 'v1.0',
      classification: 'Confidential',
      status: 'Under Review',
      controlledCopy: true,
      owner: 'Raka Pratama',
      updated: '22 Des 2026',
      effectiveDate: 'Menunggu Persetujuan',
      nextReview: '24 Des 2026',
      dueNote: 'Jatuh tempo besok',
      tags: ['endpoint', 'keamanan', 'laptop', 'vpn'],
      changeSummary: 'Rilis awal kebijakan keamanan perangkat kerja dan akses jaringan internal.',
      pages: 6,
      fileName: 'DC-POL-IT-003_v1.0_review.pdf',
      content: {
        subtitle: 'Kebijakan Penggunaan Perangkat Perusahaan',
        tujuan: 'Kebijakan ini mengatur standar keamanan penggunaan laptop, perangkat mobile, dan media penyimpanan eksternal yang terhubung ke jaringan internal data center perusahaan.',
        lingkup: 'Seluruh karyawan tetap, kontraktor, dan vendor dengan akses sistem internal BDx.',
        steps: [
          'Seluruh perangkat kerja wajib mengaktifkan enkripsi disk penuh (BitLocker / FileVault) dan kunci layar otomatis maksimal 5 menit.',
          'Akses ke sistem kontrol dokumen hanya diizinkan melalui jaringan internal perusahaan atau VPN resmi yang terautentikasi SSO.',
          'Dilarang menghubungkan perangkat pribadi yang tidak terdaftar ke segmen jaringan operasional server.'
        ]
      }
    },
    {
      id: 'DC-SOP-FAC-008',
      title: 'Pemeliharaan Berkala UPS & Baterai Lithium Zona-1',
      type: 'SOP',
      dept: 'Facility',
      version: 'v1.8',
      classification: 'Internal',
      status: 'Expired',
      controlledCopy: true,
      owner: 'Budi Santoso',
      updated: '01 Des 2025',
      effectiveDate: '01 Des 2025',
      nextReview: '24 Des 2026',
      expiryBadge: 'H-3',
      expiryDate: '24 Des 2026',
      tags: ['ups', 'facility', 'power', 'zona-1'],
      changeSummary: 'Prosedur inspeksi termografi bulanan dan uji beban baterai lithium.',
      pages: 7,
      fileName: 'DC-SOP-FAC-008_v1.8.pdf',
      content: {
        subtitle: 'Pemeliharaan Berkala UPS & Baterai Lithium Zona-1',
        tujuan: 'Menjaga keandalan catu daya kritikal Zona-1 pada tingkat ketersediaan 99.995%.',
        lingkup: 'Tim Critical Facilities Engineering dan vendor pemeliharaan UPS.',
        steps: [
          'Periksa suhu sel baterai melalui BMS dan pastikan berada pada rentang 20°C–25°C.',
          'Lakukan pemindaian termal pada terminal DC busbar.',
          'Perbarui log pemeliharaan CMMS setelah inspeksi selesai.'
        ]
      }
    },
    {
      id: 'DC-GDE-SYS-015',
      title: 'Panduan Teknis Hardening Server Linux Red Hat 9',
      type: 'Panduan Teknis',
      dept: 'IT',
      version: 'v2.0',
      classification: 'Confidential',
      status: 'Revision Required',
      controlledCopy: false,
      owner: 'Arif Hidayat',
      updated: '15 Des 2026',
      effectiveDate: 'Revisi Diperlukan',
      nextReview: '26 Des 2026',
      reviewerNote: 'Tambahkan verifikasi SELinux enforcing',
      tags: ['rhel9', 'hardening', 'cis', 'selinux'],
      changeSummary: 'Penyesuaian baseline CIS Benchmark Level 2 untuk RHEL 9.4.',
      pages: 9,
      fileName: 'DC-GDE-SYS-015_v2.0.pdf',
      content: {
        subtitle: 'Panduan Teknis Hardening Server Linux Red Hat 9',
        tujuan: 'Menyeragamkan konfigurasi keamanan sistem operasi server Linux produksi sebelum masuk klaster operasional.',
        lingkup: 'System Administrator dan Platform Security Team.',
        steps: [
          'Nonaktifkan layanan legacy dan port yang tidak diperlukan pada firewalld.',
          'Pastikan mode SELinux berada dalam status enforcing pada /etc/selinux/config.',
          'Jalankan skrip audit kepatuhan CIS sebelum serah terima server.'
        ]
      }
    },
    {
      id: 'DC-MOP-SYS-028',
      title: 'Penggantian Firmware Storage SAN Array Cluster-02',
      type: 'MOP',
      dept: 'IT',
      version: 'v1.1',
      classification: 'Highly Confidential',
      status: 'Submitted',
      controlledCopy: false,
      owner: 'Teguh Prasetyo',
      updated: '17 Des 2026',
      effectiveDate: 'Menunggu Review',
      nextReview: '—',
      tags: ['san', 'storage', 'firmware', 'cluster-02'],
      changeSummary: 'Upgrade non-disruptive controller firmware ke rilis LTS terbaru.',
      pages: 5,
      fileName: 'DC-MOP-SYS-028_v1.1.pdf',
      content: {
        subtitle: 'Penggantian Firmware Storage SAN Array Cluster-02',
        tujuan: 'Meningkatkan stabilitas I/O multipathing dan menutup kerentanan firmware controller.',
        lingkup: 'Storage Engineer & Database Infrastructure Team.',
        steps: [
          'Verifikasi dual-path redundancy aktif pada semua host ESXi.',
          'Lakukan upgrade rolling controller A terlebih dahulu, verifikasi failover selesai.',
          'Lanjutkan upgrade controller B dan cek health status array.'
        ]
      }
    },
    {
      id: 'DC-MOP-IT-007',
      title: 'Prosedur Penggantian Switch Core',
      type: 'MOP',
      dept: 'Network',
      version: 'v1.2',
      classification: 'Highly Confidential',
      status: 'Under Review',
      controlledCopy: false,
      owner: 'Dimas Wijaya',
      updated: '18 Des 2026',
      effectiveDate: 'Menunggu Review',
      nextReview: '18 Des 2026',
      dueNote: 'Terlambat 3 hari',
      tags: ['switch', 'core', 'hardware', 'rollback'],
      changeSummary: 'Penambahan langkah verifikasi optik QSFP28 dan prosedur rollback darurat.',
      pages: 6,
      fileName: 'DC-MOP-IT-007_v1.2.pdf',
      content: {
        subtitle: 'Method of Procedure — Penggantian Switch Core',
        tujuan: 'Mengganti unit switch core yang mengalami degradasi modul power tanpa gangguan trafik pelanggan.',
        lingkup: 'Network Core Team & Data Center Smart Hands.',
        steps: [
          'Lakukan pre-staging konfigurasi dan uji power-on unit pengganti di lab.',
          'Alihkan trafik aktif ke core sekunder dan verifikasi packet loss 0%.',
          'Pasang unit baru, pulihkan koneksi fiber, dan validasi BGP/OSPF adjacency.'
        ]
      }
    },
    {
      id: 'DC-SOP-IT-031',
      title: 'Prosedur Backup & Uji Pemulihan Basis Data Oracle',
      type: 'SOP',
      dept: 'IT',
      version: 'v1.0',
      classification: 'Confidential',
      status: 'Draft',
      controlledCopy: false,
      owner: 'Lestari Putri',
      updated: '16 Des 2026',
      effectiveDate: 'Draft',
      nextReview: '—',
      tags: ['oracle', 'rman', 'dr-drill'],
      changeSummary: 'Penyusunan awal standar uji restore RMAN kuartalan.',
      pages: 4,
      fileName: 'DC-SOP-IT-031_v1.0_draft.pdf',
      content: {
        subtitle: 'Prosedur Backup & Uji Pemulihan Basis Data Oracle',
        tujuan: 'Menjamin integritas arsip redo log dan kesiapan pemulihan basis data transaksi.',
        lingkup: 'Database Administrator (DBA).',
        steps: [
          'Jadwalkan full RMAN level 0 backup setiap Minggu pukul 00:30 WIB.',
          'Lakukan restore test pada lingkungan staging setiap akhir kuartal.'
        ]
      }
    },
    {
      id: 'DC-SOP-IT-012',
      title: 'Prosedur Pengelolaan Tape Backup LTO-6 (Lama)',
      type: 'SOP',
      dept: 'IT',
      version: 'v1.4',
      classification: 'Internal',
      status: 'Obsolete',
      controlledCopy: false,
      owner: 'Nadia Kusuma',
      updated: '15 Jan 2025',
      effectiveDate: '15 Jan 2025',
      nextReview: 'Tidak Berlaku',
      tags: ['tape', 'lto-6', 'legacy'],
      changeSummary: 'Digantikan oleh DC-SOP-IT-001 (Backup Cloud & DRC Object Lock).',
      pages: 5,
      fileName: 'DC-SOP-IT-012_v1.4_obsolete.pdf',
      content: {
        subtitle: 'Prosedur Pengelolaan Tape Backup LTO-6 (Status Obsolete)',
        tujuan: 'Dokumen historis pengelolaan media pita magnetik LTO-6 sebelum migrasi ke DRC.',
        lingkup: 'Arsip historis audit kepatuhan.',
        steps: [
          'Dokumen ini sudah tidak berlaku dan digantikan oleh DC-SOP-IT-001 v2.1.'
        ]
      }
    },
    {
      id: 'DC-MOP-FAC-004',
      title: 'Uji Beban Chiller Cadangan Gedung B',
      type: 'MOP',
      dept: 'Facility',
      version: 'v1.2',
      classification: 'Internal',
      status: 'Rejected',
      controlledCopy: false,
      owner: 'Budi Santoso',
      updated: '04 Des 2026',
      effectiveDate: 'Ditolak',
      nextReview: '—',
      tags: ['chiller', 'cooling', 'gedung-b'],
      changeSummary: 'Ditolak karena jadwal bentrok dengan pemeliharaan trafo MV-02.',
      pages: 4,
      fileName: 'DC-MOP-FAC-004_v1.2.pdf',
      content: {
        subtitle: 'Uji Beban Chiller Cadangan Gedung B',
        tujuan: 'Menguji kapasitas pendinginan chiller unit B-03 pada beban 80%.',
        lingkup: 'Facility Mechanical Team.',
        steps: [
          'Pastikan valve isolasi sekunder dalam posisi terbuka penuh sebelum start pompa.'
        ]
      }
    },
    {
      id: 'DC-POL-HR-009',
      title: 'Pedoman Kerja Jarak Jauh Darurat (Lama)',
      type: 'Kebijakan',
      dept: 'HR',
      version: 'v1.0',
      classification: 'Internal',
      status: 'Archived',
      controlledCopy: false,
      owner: 'Nadia Kusuma',
      updated: '09 Sep 2024',
      effectiveDate: '09 Sep 2024',
      nextReview: 'Diarsipkan',
      tags: ['remote', 'bcp', 'arsip'],
      changeSummary: 'Diarsipkan ke repositori kepatuhan historis.',
      pages: 3,
      fileName: 'DC-POL-HR-009_v1.0.pdf',
      content: {
        subtitle: 'Pedoman Kerja Jarak Jauh Darurat (Arsip)',
        tujuan: 'Pedoman transisi operasional darurat tahun 2024.',
        lingkup: 'Seluruh karyawan non-operasional fisik.',
        steps: [
          'Dokumen disimpan sebagai referensi arsip perusahaan.'
        ]
      }
    }
  ],

  notifications: [
    {
      id: 'notif-1',
      group: 'Hari Ini',
      unread: true,
      type: 'approval',
      title: 'Permintaan Persetujuan: DC-POL-IT-003 (v1.0)',
      desc: 'Siti Rahmawati menugaskan Anda sebagai peninjau teknis untuk Kebijakan Penggunaan Perangkat.',
      time: '10 menit lalu',
      docId: 'DC-POL-IT-003',
      targetView: 'approval'
    },
    {
      id: 'notif-2',
      group: 'Hari Ini',
      unread: true,
      type: 'revision',
      title: 'Revisi Diperlukan: DC-MOP-IT-007 (v1.2)',
      desc: 'Dimas Wijaya meminta revisi pada bagian langkah rollback untuk Prosedur Penggantian Switch Core.',
      time: '2 jam lalu',
      docId: 'DC-MOP-IT-007',
      targetView: 'approval'
    },
    {
      id: 'notif-3',
      group: 'Hari Ini',
      unread: true,
      type: 'expiry',
      title: 'Pengingat Kedaluwarsa (H-14): DC-SOP-IT-001',
      desc: 'Dokumen Prosedur Backup Server perlu ditinjau ulang sebelum 04 Jan 2027.',
      time: '08:00 WIB',
      docId: 'DC-SOP-IT-001',
      targetView: 'detail'
    },
    {
      id: 'notif-4',
      group: 'Sebelumnya',
      unread: false,
      type: 'active',
      title: 'Status Berubah ke Active: DC-SOP-IT-001 (v2.1)',
      desc: 'Dokumen Prosedur Backup Server telah disetujui dan dipublikasikan sebagai Controlled Copy.',
      time: 'Kemarin · 16:45 WIB',
      docId: 'DC-SOP-IT-001',
      targetView: 'detail'
    },
    {
      id: 'notif-5',
      group: 'Sebelumnya',
      unread: false,
      type: 'obsolete',
      title: 'Status Berubah ke Obsolete: DC-SOP-IT-012 (v1.4)',
      desc: 'Prosedur Pengelolaan Tape Backup LTO-6 telah ditandai sebagai Obsolete oleh Document Controller.',
      time: '18 Des 2026',
      docId: 'DC-SOP-IT-012',
      targetView: 'detail'
    }
  ],

  auditLogs: [
    { time: '21 Des 2026 · 04:26:12', user: 'Raka Pratama', empId: 'EMP-20418', activity: 'Pratinjau Controlled Copy', docId: 'DC-SOP-IT-001 (v2.1)', ip: '10.24.18.104', result: 'Berhasil' },
    { time: '21 Des 2026 · 04:10:05', user: 'Siti Rahmawati', empId: 'EMP-10294', activity: 'Minta Revisi Dokumen', docId: 'DC-POL-IT-003 (v1.0)', ip: '10.24.12.45', result: 'Berhasil' },
    { time: '20 Des 2026 · 17:42:51', user: 'Dimas Wijaya', empId: 'EMP-19302', activity: 'Percobaan Unduh Strictly Confidential', docId: 'DC-RBK-SEC-007 (v2.4)', ip: '10.24.19.88', result: 'Ditolak' },
    { time: '20 Des 2026 · 15:18:09', user: 'Budi Santoso', empId: 'EMP-10002', activity: 'Pembaruan Delegasi Approver', docId: '—', ip: '10.24.10.12', result: 'Berhasil' },
    { time: '20 Des 2026 · 11:05:33', user: 'Arif Hidayat', empId: 'EMP-14109', activity: 'Akses Dokumen Terbatas (403)', docId: 'DC-MOP-IT-007 (v1.2)', ip: '10.24.22.71', result: 'Ditolak' },
    { time: '19 Des 2026 · 16:20:44', user: 'Lestari Putri', empId: 'EMP-21104', activity: 'Unggah Draf Dokumen Baru', docId: 'DC-SOP-IT-031 (v1.0)', ip: '10.24.18.119', result: 'Berhasil' }
  ],

  adminUsers: [
    { name: 'Budi Santoso', empId: 'EMP-10002', role: 'Administrator', functions: 'Author, Reviewer, Approver, Viewer', dept: 'IT', clearance: 'Strictly Confidential', status: 'Aktif' },
    { name: 'Siti Rahmawati', empId: 'EMP-10294', role: 'Document Controller', functions: 'Reviewer, Approver, Viewer', dept: 'IT', clearance: 'Highly Confidential', status: 'Aktif' },
    { name: 'Raka Pratama', empId: 'EMP-20418', role: 'Employee', functions: 'Author, Viewer', dept: 'IT', clearance: 'Confidential', status: 'Aktif' },
    { name: 'Nadia Kusuma', empId: 'EMP-18821', role: 'Auditor', functions: 'Viewer', dept: 'Security', clearance: 'Highly Confidential', status: 'Aktif' },
    { name: 'Arif Hidayat', empId: 'EMP-14109', role: 'Employee', functions: 'Viewer', dept: 'Facility', clearance: 'Internal', status: 'Nonaktif' }
  ],

  departments: [
    { code: 'IT', name: 'Information Technology & Infra', head: 'Budi Santoso', docs: 64 },
    { code: 'NET', name: 'Network & Core Interconnection', head: 'Dimas Wijaya', docs: 28 },
    { code: 'SEC', name: 'Information & Physical Security', head: 'Nadia Kusuma', docs: 19 },
    { code: 'FAC', name: 'Critical Facilities & MEP', head: 'Budi Santoso', docs: 25 },
    { code: 'HR', name: 'Human Resources & Compliance', head: 'Siti Rahmawati', docs: 12 }
  ],

  docTypes: [
    { code: 'SOP', name: 'Standard Operating Procedure', prefix: 'DC-SOP-{DEPT}-{SEQ}', reviewCycle: '12 Bulan' },
    { code: 'MOP', name: 'Method of Procedure', prefix: 'DC-MOP-{DEPT}-{SEQ}', reviewCycle: '6 Bulan' },
    { code: 'RBK', name: 'Runbook Insiden & Operasional', prefix: 'DC-RBK-{DEPT}-{SEQ}', reviewCycle: '6 Bulan' },
    { code: 'POL', name: 'Kebijakan Perusahaan', prefix: 'DC-POL-{DEPT}-{SEQ}', reviewCycle: '12 Bulan' },
    { code: 'GDE', name: 'Panduan Teknis', prefix: 'DC-GDE-{DEPT}-{SEQ}', reviewCycle: '12 Bulan' }
  ],

  approvalTemplates: [
    { name: 'Alur Standar SOP / Panduan', steps: 'Author → Document Controller → Dept Head', sla: '3 Hari Kerja' },
    { name: 'Alur Perubahan Kritis (MOP Tier-III)', steps: 'Author → Peer Reviewer → Network/Facility Lead → DC Controller', sla: '2 Hari Kerja' },
    { name: 'Alur Kebijakan & Strictly Confidential', steps: 'Author → Security Lead → CISO / Director → DC Controller', sla: '5 Hari Kerja' }
  ],

  delegations: [
    { from: 'Budi Santoso (EMP-10002)', to: 'Siti Rahmawati (EMP-10294)', period: '22 Des 2026 – 28 Des 2026', reason: 'Cuti Tahunan', active: true },
    { from: 'Dimas Wijaya (EMP-19302)', to: 'Raka Pratama (EMP-20418)', period: '02 Jan 2027 – 05 Jan 2027', reason: 'Audit Eksternal DC02', active: false }
  ]
};

