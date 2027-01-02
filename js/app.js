(function () {
  const DATA = window.BDX_DATA;
  const ICONS = window.Icons;

  const state = {
    view: 'tasks', // tasks | documents | detail | compare | upload | approval | notifications | reports | audit | admin | login | error
    errorCode: '403',
    role: 'Document Controller',
    sidebarCollapsed: false,
    mobileMenuOpen: false,
    mobileSearchOpen: false,
    searchQuery: '',
    bellOpen: false,
    userMenuOpen: false,

    // Data copies so edits persist in session
    documents: JSON.parse(JSON.stringify(DATA.documents)),
    notifications: JSON.parse(JSON.stringify(DATA.notifications)),
    auditLogs: JSON.parse(JSON.stringify(DATA.auditLogs)),
    adminUsers: JSON.parse(JSON.stringify(DATA.adminUsers)),
    systemSettings: {
      enforceInternalNetwork: true,
      watermarkControlledCopy: true,
      blockStrictlyDownload: true,
      defaultReviewDays: 365
    },

    // Tasks screen
    expiryFilter: 'Semua',

    // Documents list filters
    docTab: 'Semua Dokumen',
    filterType: 'Semua Jenis',
    filterStatus: 'Semua Status',
    filterClass: 'Semua Klasifikasi',

    // Detail screen
    selectedDocId: 'DC-SOP-IT-001',
    detailSubTab: 'Ringkasan',
    previewZoom: 100,
    newCommentText: '',

    // Compare screen
    compareLeftVer: 'v2.0',
    compareRightVer: 'v2.1',

    // Upload wizard
    wizardStep: 1,
    wizardErrors: {},
    wizardUploadProgress: 0,
    wizardUploading: false,
    wizard: {
      type: 'SOP',
      dept: 'IT',
      classification: 'Internal',
      title: '',
      owner: '',
      effectiveDate: '2027-01-05',
      tags: 'sop, datacenter, operasional',
      changeSummary: '',
      fileName: '',
      fileSize: ''
    },

    // Approval screen
    approvalDocId: 'DC-POL-IT-003',
    reviewComment: '',
    reviewError: '',

    // Audit filters
    auditUserFilter: 'Semua Pengguna',
    auditActivityFilter: 'Semua Aktivitas',
    auditDocFilter: '',

    // Admin sub-tab
    adminTab: 'Pengguna & Role'
  };

  function getRoleMeta() {
    return DATA.roles[state.role];
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(message, type = 'default') {
    const root = document.getElementById('toast-root');
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = `<span>${escapeHtml(message)}</span>`;
    root.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 3200);
  }

  function addAuditLog(activity, docId, result = 'Berhasil') {
    const roleMeta = getRoleMeta();
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const ss = String(now.getSeconds()).padStart(2, '0');
    state.auditLogs.unshift({
      time: `31 Des 2026 · ${hh}:${mm}:${ss}`,
      user: roleMeta.user,
      empId: roleMeta.empId,
      activity,
      docId: docId || '—',
      ip: '10.24.18.104',
      result
    });
  }

  function getStatusBadge(status) {
    const map = {
      'Active': 'badge-active',
      'Under Review': 'badge-under-review',
      'Submitted': 'badge-submitted',
      'Approved': 'badge-approved',
      'Revision Required': 'badge-revision',
      'Expired': 'badge-expired',
      'Rejected': 'badge-rejected',
      'Draft': 'badge-draft',
      'Obsolete': 'badge-obsolete',
      'Archived': 'badge-archived'
    };
    return `<span class="badge ${map[status] || 'badge-draft'}">${escapeHtml(status)}</span>`;
  }

  function getClassBadge(cls) {
    const map = {
      'Internal': 'badge-internal',
      'Confidential': 'badge-confidential',
      'Highly Confidential': 'badge-highly',
      'Strictly Confidential': 'badge-strictly'
    };
    const lockIcon = cls === 'Strictly Confidential' ? ICONS.lock : '';
    return `<span class="badge badge-square ${map[cls] || 'badge-internal'}">${lockIcon}${escapeHtml(cls)}</span>`;
  }

  function getPendingApprovalDocs() {
    return state.documents.filter(d => d.status === 'Under Review' || d.status === 'Submitted');
  }

  function getUnreadCount() {
    return state.notifications.filter(n => n.unread).length;
  }

  function getDocById(id) {
    return state.documents.find(d => d.id === id) || state.documents[0];
  }

  function navigate(view, opts = {}) {
    state.view = view;
    state.bellOpen = false;
    state.userMenuOpen = false;
    state.mobileMenuOpen = false;
    state.mobileSearchOpen = false;
    if (opts.docId) state.selectedDocId = opts.docId;
    if (opts.approvalDocId) state.approvalDocId = opts.approvalDocId;
    if (opts.detailSubTab) state.detailSubTab = opts.detailSubTab;
    if (opts.errorCode) state.errorCode = opts.errorCode;
    if (opts.docTab) state.docTab = opts.docTab;
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function downloadCsv(filename, rows) {
    const csv = rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function getVisibleNavItems() {
    const pendingCount = getPendingApprovalDocs().length;
    const unreadCount = getUnreadCount();
    const role = state.role;

    const all = [
      { id: 'tasks', label: 'Tugas Saya', icon: ICONS.checkSquare, roles: ['Administrator', 'Document Controller', 'Auditor', 'Employee'] },
      { id: 'documents', label: 'Dokumen', icon: ICONS.fileText, roles: ['Administrator', 'Document Controller', 'Auditor', 'Employee'] },
      { id: 'upload', label: 'Unggah Dokumen', icon: ICONS.upload, roles: ['Administrator', 'Document Controller', 'Employee'] },
      { id: 'approval', label: 'Persetujuan', icon: ICONS.userCheck, badge: pendingCount, badgePrimary: true, roles: ['Administrator', 'Document Controller'] },
      { id: 'notifications', label: 'Notifikasi', icon: ICONS.bell, badge: unreadCount, badgePrimary: false, roles: ['Administrator', 'Document Controller', 'Auditor', 'Employee'] },
      { id: 'reports', label: 'Laporan', icon: ICONS.barChart, roles: ['Administrator', 'Document Controller'] },
      { id: 'audit', label: 'Audit Log', icon: ICONS.history, roles: ['Administrator', 'Document Controller', 'Auditor'] },
      { id: 'admin', label: 'Administrasi', icon: ICONS.settings, roles: ['Administrator'] }
    ];

    return all.filter(item => item.roles.includes(role));
  }

  function renderSidebar() {
    const items = getVisibleNavItems();
    const activeView = (state.view === 'detail' || state.view === 'compare') ? 'documents' : state.view;
    return `
      <aside class="sidebar ${state.sidebarCollapsed ? 'collapsed' : ''} ${state.mobileMenuOpen ? 'mobile-open' : ''}" aria-label="Menu navigasi">
        <div class="sidebar-top-scroll">
          <div class="sidebar-brand">
            <button class="brand-link" data-action="go-home" title="BDx DC-DocControl">
              ${state.sidebarCollapsed
                ? `<div class="brand-logo-compact"><img src="assets/img/bdx-logo.png" alt="BDx Logo" /></div>`
                : `<div class="brand-logo-wrap">
                    <div class="brand-logo-compact"><img src="assets/img/bdx-logo.png" alt="BDx Logo" /></div>
                    <div class="brand-text-group">
                      <span class="brand-title">DC-DocControl</span>
                      <span class="brand-subtitle">BDx Data Centers</span>
                    </div>
                  </div>`
              }
            </button>
            <button class="sidebar-toggle-btn desktop-only-btn" data-action="toggle-sidebar" title="${state.sidebarCollapsed ? 'Perluas menu samping' : 'Ciutkan menu samping'}">
              ${ICONS.panelLeft}
            </button>
            <button class="sidebar-toggle-btn mobile-drawer-close" data-action="close-mobile-menu" title="Tutup menu" aria-label="Tutup menu">
              ${ICONS.x}
            </button>
          </div>
          <nav class="sidebar-nav" aria-label="Navigasi utama">
            ${items.map(item => `
              <button class="nav-item ${activeView === item.id ? 'active' : ''}" data-nav="${item.id}" title="${escapeHtml(item.label)}">
                <span class="nav-item-left">
                  <span class="nav-item-icon">${item.icon}</span>
                  <span class="nav-label truncate">${escapeHtml(item.label)}</span>
                </span>
                ${item.badge !== undefined && item.badge > 0
                  ? `<span class="nav-badge ${item.badgePrimary ? 'primary' : ''}">${item.badge}</span>`
                  : ''}
              </button>
            `).join('')}
          </nav>
          <div class="mobile-role-section">
            <label class="mobile-role-label" for="mobile-role-select">Pratinjau Peran</label>
            <select class="select-input" id="mobile-role-select">
              ${Object.keys(DATA.roles).map(r => `<option value="${escapeHtml(r)}" ${state.role === r ? 'selected' : ''}>${escapeHtml(r)}</option>`).join('')}
            </select>
            <button class="nav-item mobile-logout-item" data-nav="login">
              <span class="nav-item-left">
                <span class="nav-item-icon">${ICONS.logout}</span>
                <span class="nav-label">Keluar (SSO Login)</span>
              </span>
            </button>
          </div>
        </div>
        <div class="sidebar-footer" title="ISO 27001 & Tier-III Compliant">
          ${ICONS.lock}
          <span class="sidebar-footer-text">ISO 27001 &amp; Tier-III Compliant</span>
        </div>
      </aside>
    `;
  }

  function renderMobileBottomNav() {
    const pendingCount = getPendingApprovalDocs().length;
    const unreadCount = getUnreadCount();
    const activeView = (state.view === 'detail' || state.view === 'compare') ? 'documents' : state.view;
    const canUpload = state.role !== 'Auditor';
    const canApprove = ['Administrator', 'Document Controller'].includes(state.role);

    const tabs = [
      { id: 'tasks', label: 'Tugas', icon: ICONS.checkSquare },
      { id: 'documents', label: 'Dokumen', icon: ICONS.fileText }
    ];
    if (canUpload) {
      tabs.push({ id: 'upload', label: 'Unggah', icon: ICONS.upload });
    }
    if (canApprove) {
      tabs.push({ id: 'approval', label: 'Setujui', icon: ICONS.userCheck, badge: pendingCount });
    } else {
      tabs.push({ id: 'notifications', label: 'Notif', icon: ICONS.bell, badge: unreadCount });
    }

    return `
      <nav class="mobile-bottom-nav" aria-label="Navigasi cepat mobile">
        ${tabs.map(t => `
          <button class="mobile-bottom-item ${activeView === t.id && !state.mobileMenuOpen ? 'active' : ''}" data-nav="${t.id}">
            <span class="mobile-bottom-icon">
              ${t.icon}
              ${t.badge ? `<span class="mobile-bottom-badge">${t.badge}</span>` : ''}
            </span>
            <span class="mobile-bottom-label">${escapeHtml(t.label)}</span>
          </button>
        `).join('')}
        <button class="mobile-bottom-item ${state.mobileMenuOpen ? 'active' : ''}" data-action="toggle-mobile-menu" aria-label="Buka semua menu">
          <span class="mobile-bottom-icon">
            ${ICONS.menu}
            ${canApprove && unreadCount > 0 ? `<span class="mobile-bottom-dot" aria-hidden="true"></span>` : ''}
          </span>
          <span class="mobile-bottom-label">Menu</span>
        </button>
      </nav>
    `;
  }

  function renderTopbar() {
    const roleMeta = getRoleMeta();
    const unreadCount = getUnreadCount();
    const unreadNotifs = state.notifications.slice(0, 4);

    return `
      <header class="topbar">
        <div class="topbar-main-row">
          <div class="topbar-left-mobile">
            <button class="icon-btn mobile-menu-btn" data-action="toggle-mobile-menu" aria-label="Buka menu navigasi" title="Menu">
              ${ICONS.menu}
            </button>
            <button class="mobile-brand-btn" data-action="go-home" aria-label="BDx DC-DocControl">
              <img src="assets/img/bdx-logo.png" alt="BDx" class="mobile-brand-logo" />
              <span class="mobile-brand-title">DC-DocControl</span>
            </button>
          </div>

          <div class="topbar-search">
            <span class="topbar-search-icon">${ICONS.search}</span>
            <input
              type="text"
              id="global-search-input"
              placeholder="Cari nomor dokumen, judul, tag..."
              value="${escapeHtml(state.searchQuery)}"
            />
            ${state.searchQuery ? `<button class="topbar-search-clear" data-action="clear-search" title="Hapus pencarian">${ICONS.x}</button>` : ''}
          </div>

          <div class="topbar-actions">
            <label class="role-switcher" title="Ubah pratinjau peran pengguna">
              <span>Pratinjau Peran:</span>
              <select id="role-select">
                ${Object.keys(DATA.roles).map(r => `<option value="${escapeHtml(r)}" ${state.role === r ? 'selected' : ''}>${escapeHtml(r)}</option>`).join('')}
              </select>
            </label>

            <button class="icon-btn mobile-search-toggle ${state.mobileSearchOpen || state.searchQuery ? 'active' : ''}" data-action="toggle-mobile-search" aria-label="Cari dokumen" title="Cari dokumen">
              ${ICONS.search}
            </button>

            <button class="icon-btn" data-action="toggle-bell" title="Notifikasi" aria-label="Notifikasi">
              ${ICONS.bell}
              ${unreadCount > 0 ? `<span class="bell-count">${unreadCount}</span>` : ''}
            </button>

            <button class="user-menu-btn" data-action="toggle-user-menu" aria-label="Menu pengguna">
              <span class="avatar-circle">${escapeHtml(roleMeta.initials)}</span>
              <div class="user-meta-wrap">
                <div class="user-meta-name">${escapeHtml(roleMeta.user)}</div>
                <div class="user-meta-sub">${escapeHtml(roleMeta.subtitle)}</div>
              </div>
              <span class="user-chevron">${ICONS.chevronDown}</span>
            </button>

            ${state.bellOpen ? `
              <div class="popover-menu">
                <div class="popover-header">
                  <span>Notifikasi (${unreadCount} belum dibaca)</span>
                  <button class="btn-link" style="font-size:12px" data-action="mark-all-read">Tandai dibaca</button>
                </div>
                ${unreadNotifs.map(n => `
                  <button class="popover-item" data-notif-id="${escapeHtml(n.id)}">
                    <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;">
                      <strong style="font-size:12px;color:${n.unread ? 'var(--ds-primary)' : 'var(--ds-text)'}">${n.unread ? '● ' : ''}${escapeHtml(n.title)}</strong>
                    </div>
                    <span style="font-size:12px;color:var(--ds-text-secondary)">${escapeHtml(n.desc)}</span>
                    <span style="font-size:11px;color:var(--ds-text-muted)">${escapeHtml(n.time)}</span>
                  </button>
                `).join('')}
                <div style="padding:8px 14px;background:var(--ds-canvas);text-align:center;border-top:1px solid var(--ds-border-light)">
                  <button class="btn-link" style="font-size:12px" data-nav="notifications">Lihat Semua Notifikasi</button>
                </div>
              </div>
            ` : ''}

            ${state.userMenuOpen ? `
              <div class="popover-menu narrow">
                <div class="popover-header">
                  <div>
                    <div style="font-size:13px">${escapeHtml(roleMeta.user)}</div>
                    <div style="font-size:11px;font-weight:400;color:var(--ds-text-muted)">${escapeHtml(roleMeta.empId)} · ${escapeHtml(roleMeta.dept)}</div>
                  </div>
                </div>
                <button class="popover-action-row" data-nav="tasks">${ICONS.checkSquare} Tugas Saya</button>
                <button class="popover-action-row" data-nav="notifications">${ICONS.bell} Notifikasi (${unreadCount})</button>
                <button class="popover-action-row" data-action="show-error" data-code="403">${ICONS.alertTriangle} Simulasi Error 403</button>
                <button class="popover-action-row" data-action="show-error" data-code="404">${ICONS.alertTriangle} Simulasi Error 404</button>
                <button class="popover-action-row danger" data-nav="login">${ICONS.logout} Keluar (Layar Login SSO)</button>
              </div>
            ` : ''}
          </div>
        </div>

        ${state.mobileSearchOpen || state.searchQuery ? `
          <div class="mobile-search-bar">
            <div class="mobile-search-input-wrap">
              <span class="topbar-search-icon">${ICONS.search}</span>
              <input
                type="search"
                id="mobile-search-input"
                placeholder="Cari nomor dokumen, judul, tag..."
                value="${escapeHtml(state.searchQuery)}"
              />
              ${state.searchQuery
                ? `<button class="topbar-search-clear" data-action="clear-search" title="Hapus pencarian">${ICONS.x}</button>`
                : ''
              }
            </div>
            <button class="btn btn-secondary btn-sm" data-action="close-mobile-search">Tutup</button>
          </div>
        ` : ''}
      </header>
    `;
  }

  function renderFooter() {
    return `
      <footer class="app-footer">
        <div style="display:flex;align-items:center;gap:8px;">
          <span class="status-dot"></span>
          <span>Terhubung via jaringan internal</span>
        </div>
        <div class="font-mono" style="font-size:11px;color:var(--ds-text-muted);">
          BDx Data Centers · DC-DocControl v2.4 · Role: ${escapeHtml(state.role)}
        </div>
      </footer>
    `;
  }

  /* ==================== VIEW: TUGAS SAYA ==================== */
  function renderTasksView() {
    const waitingReview = state.documents.filter(d => d.status === 'Under Review').length;
    const waitingApproval = state.documents.filter(d => d.status === 'Submitted').length;
    const revisionReq = state.documents.filter(d => d.status === 'Revision Required').length;
    const expiringDocs = state.documents.filter(d => d.expiryBadge);

    const filteredExpiring = state.expiryFilter === 'Semua'
      ? expiringDocs
      : expiringDocs.filter(d => d.expiryBadge === state.expiryFilter);

    const actionDocs = state.documents.filter(d =>
      ['Under Review', 'Submitted', 'Revision Required'].includes(d.status)
    ).slice(0, 4);

    const inProgressDocs = [
      { id: 'DC-MOP-SYS-028', ver: 'v1.1', title: 'Penggantian Firmware Storage SAN Array Cluster-02', status: 'Under Review', currentStep: 2, steps: ['Pengajuan', 'Tinjau', 'Approval', 'Active'] },
      { id: 'DC-POL-IT-003', ver: 'v1.0', title: 'Kebijakan Penggunaan Perangkat', status: 'Under Review', currentStep: 3, steps: ['Pengajuan', 'Tinjau', 'Approval', 'Publikasi'] }
    ];

    return `
      <div class="breadcrumb">
        <span>Beranda</span> <span>›</span> <span class="breadcrumb-current">Tugas Saya</span>
      </div>
      <div class="page-header">
        <div>
          <h1 class="page-title">Tugas Saya</h1>
          <p class="page-subtitle">Daftar prioritas dokumen yang memerlukan tinjauan, persetujuan, atau pembaruan Anda hari ini.</p>
        </div>
        <div class="header-actions">
          ${state.role !== 'Auditor' ? `<button class="btn btn-primary" data-nav="upload">${ICONS.upload} Unggah Dokumen</button>` : ''}
        </div>
      </div>

      <div class="kpi-grid">
        <button class="kpi-card clickable" data-action="jump-docs-filter" data-status="Under Review">
          <div>
            <div class="kpi-label">Menunggu Review</div>
            <div class="kpi-value" style="color:#B45309">${waitingReview}</div>
          </div>
          <div class="kpi-icon-box" style="background:#FEF3C7;color:#B45309">${ICONS.fileText}</div>
        </button>
        <button class="kpi-card clickable" data-action="jump-docs-filter" data-status="Submitted">
          <div>
            <div class="kpi-label">Menunggu Approval</div>
            <div class="kpi-value" style="color:#1D4ED8">${waitingApproval}</div>
          </div>
          <div class="kpi-icon-box" style="background:#DBEAFE;color:#1D4ED8">${ICONS.userCheck}</div>
        </button>
        <button class="kpi-card clickable" data-action="jump-docs-filter" data-status="Revision Required">
          <div>
            <div class="kpi-label">Revision Required</div>
            <div class="kpi-value" style="color:#C2410C">${revisionReq}</div>
          </div>
          <div class="kpi-icon-box" style="background:#FFEDD5;color:#C2410C">${ICONS.rotateCcw}</div>
        </button>
        <button class="kpi-card clickable" data-action="jump-docs-filter" data-status="Expired">
          <div>
            <div class="kpi-label">Akan Kedaluwarsa</div>
            <div class="kpi-value" style="color:#B91C1C">${expiringDocs.length}</div>
          </div>
          <div class="kpi-icon-box" style="background:#FEE2E2;color:#B91C1C">${ICONS.clock}</div>
        </button>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <h2 class="card-title">Perlu Tindakan Saya</h2>
            <span class="badge badge-primary-soft">${actionDocs.length} tugas</span>
          </div>
          <span class="text-muted" style="font-size:12px;">Diurutkan berdasarkan tenggat terdekat</span>
        </div>
        <div>
          ${actionDocs.map(doc => {
            const btnLabel = doc.status === 'Revision Required'
              ? 'Perbaiki Revisi'
              : (doc.status === 'Submitted' ? 'Setujui Dokumen' : 'Tinjau Sekarang');
            const isPrimaryBtn = doc.status === 'Under Review';
            return `
              <div class="task-row">
                <div>
                  <div class="task-title-line">
                    <button class="btn-link doc-code" data-open-doc="${escapeHtml(doc.id)}">${escapeHtml(doc.id)}</button>
                    <span class="task-title">${escapeHtml(doc.title)}</span>
                    ${getStatusBadge(doc.status)}
                    ${getClassBadge(doc.classification)}
                  </div>
                  <div class="task-meta">
                    <span>Pengaju: ${escapeHtml(doc.owner)} (${escapeHtml(doc.dept)})</span>
                    <span>Tenggat: ${escapeHtml(doc.nextReview || doc.updated)}</span>
                    ${doc.dueNote ? `<span class="badge badge-expired">${escapeHtml(doc.dueNote)}</span>` : ''}
                    ${doc.reviewerNote ? `<span style="color:var(--ds-orange)">Catatan Peninjau: ${escapeHtml(doc.reviewerNote)}</span>` : ''}
                  </div>
                </div>
                <div>
                  ${doc.status === 'Revision Required'
                    ? `<button class="btn btn-secondary btn-sm" data-open-doc="${escapeHtml(doc.id)}">${btnLabel}</button>`
                    : `<button class="btn ${isPrimaryBtn ? 'btn-primary' : 'btn-secondary'} btn-sm" data-open-approval="${escapeHtml(doc.id)}">${btnLabel}</button>`
                  }
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="dashboard-grid-2">
        <div class="card">
          <div class="card-header">
            <h2 class="card-title">Dokumen Saya yang Sedang Diproses</h2>
            <span class="text-muted" style="font-size:12px;">${inProgressDocs.length} dokumen</span>
          </div>
          <div class="card-body">
            ${inProgressDocs.map(item => `
              <div class="progress-card-item">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                  <div>
                    <button class="btn-link doc-code" data-open-doc="${escapeHtml(item.id)}">${escapeHtml(item.id)}</button>
                    <span class="font-mono text-muted" style="font-size:12px;margin-left:6px;">${escapeHtml(item.ver)}</span>
                  </div>
                  ${getStatusBadge(item.status)}
                </div>
                <div style="font-weight:600;margin-top:4px;">${escapeHtml(item.title)}</div>
                <div class="stepper-mini">
                  ${item.steps.map((s, idx) => {
                    const num = idx + 1;
                    const cls = num < item.currentStep ? 'done' : (num === item.currentStep ? 'current' : '');
                    return `
                      <div class="stepper-mini-step ${cls}">
                        <span class="step-dot">${num < item.currentStep ? '✓' : num}</span>
                        <span>${escapeHtml(s)}</span>
                      </div>
                    `;
                  }).join('')}
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h2 class="card-title">Akan Kedaluwarsa / Perlu Ditinjau</h2>
            <div class="pill-group">
              ${['Semua', 'H-3', 'H-14', 'H-30'].map(p => `
                <button class="pill-btn ${state.expiryFilter === p ? 'active' : ''}" data-expiry-pill="${p}">${p}</button>
              `).join('')}
            </div>
          </div>
          <div>
            ${filteredExpiring.map(doc => `
              <div class="task-row">
                <div>
                  <div class="task-title-line">
                    <button class="btn-link doc-code" data-open-doc="${escapeHtml(doc.id)}">${escapeHtml(doc.id)}</button>
                    <span class="badge ${doc.expiryBadge === 'H-3' ? 'badge-expired' : (doc.expiryBadge === 'H-14' ? 'badge-revision' : 'badge-submitted')}">${escapeHtml(doc.expiryBadge)}</span>
                  </div>
                  <div style="font-weight:600;font-size:13px;">${escapeHtml(doc.title)}</div>
                  <div class="text-muted" style="font-size:12px;">Kedaluwarsa: ${escapeHtml(doc.expiryDate)}</div>
                </div>
                <button class="btn btn-secondary btn-sm" data-open-doc="${escapeHtml(doc.id)}">Tinjau Ulang</button>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  /* ==================== VIEW: DOKUMEN LIST ==================== */
  function getFilteredDocuments() {
    return state.documents.filter(doc => {
      if (state.docTab === 'Active' && doc.status !== 'Active') return false;
      if (state.docTab === 'Dalam Alur Persetujuan' && !['Under Review', 'Submitted', 'Approved', 'Revision Required', 'Draft'].includes(doc.status)) return false;
      if (state.docTab === 'Obsolete & Archived' && !['Obsolete', 'Archived', 'Expired', 'Rejected'].includes(doc.status)) return false;

      if (state.filterType !== 'Semua Jenis' && doc.type !== state.filterType) return false;
      if (state.filterStatus !== 'Semua Status' && doc.status !== state.filterStatus) return false;
      if (state.filterClass !== 'Semua Klasifikasi' && doc.classification !== state.filterClass) return false;

      if (state.searchQuery.trim()) {
        const q = state.searchQuery.trim().toLowerCase();
        const hay = `${doc.id} ${doc.title} ${doc.dept} ${doc.owner} ${(doc.tags || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderDocumentsView() {
    const filtered = getFilteredDocuments();
    const totalCount = state.documents.length;
    const activeCount = state.documents.filter(d => d.status === 'Active').length;
    const reviewCount = state.documents.filter(d => ['Under Review', 'Submitted'].includes(d.status)).length;
    const actionCount = state.documents.filter(d => ['Revision Required', 'Expired'].includes(d.status)).length;

    const types = ['Semua Jenis', 'SOP', 'MOP', 'Runbook', 'Kebijakan', 'Panduan Teknis'];
    const statuses = ['Semua Status', 'Active', 'Under Review', 'Submitted', 'Approved', 'Revision Required', 'Draft', 'Expired', 'Obsolete', 'Rejected', 'Archived'];
    const classes = ['Semua Klasifikasi', 'Internal', 'Confidential', 'Highly Confidential', 'Strictly Confidential'];

    return `
      <div class="breadcrumb">
        <button class="breadcrumb-link" data-nav="tasks">Beranda</button> <span>›</span> <span class="breadcrumb-current">Dokumen</span>
      </div>
      <div class="page-header">
        <div>
          <h1 class="page-title">Daftar Dokumen Terkendali</h1>
          <p class="page-subtitle">Kelola dan telusuri SOP, MOP, runbook, kebijakan, serta panduan teknis operasional pusat data.</p>
        </div>
        <div class="header-actions">
          <button class="btn btn-secondary" data-action="export-docs">${ICONS.download} Ekspor Daftar</button>
          ${state.role !== 'Auditor' ? `<button class="btn btn-primary" data-nav="upload">${ICONS.upload} Unggah Dokumen</button>` : ''}
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <div>
            <div class="kpi-label">Total Dokumen Terdaftar</div>
            <div class="kpi-value-row"><span class="kpi-value">${totalCount}</span><span class="kpi-sub">5 departemen</span></div>
          </div>
        </div>
        <div class="kpi-card">
          <div>
            <div class="kpi-label">Dokumen Active</div>
            <div class="kpi-value-row"><span class="kpi-value" style="color:var(--ds-success)">${activeCount}</span><span class="kpi-sub">Controlled Copy</span></div>
          </div>
        </div>
        <div class="kpi-card">
          <div>
            <div class="kpi-label">Dalam Peninjauan</div>
            <div class="kpi-value-row"><span class="kpi-value" style="color:var(--ds-warning)">${reviewCount}</span><span class="kpi-sub">Under Review &amp; Submitted</span></div>
          </div>
        </div>
        <div class="kpi-card">
          <div>
            <div class="kpi-label">Perlu Tindakan</div>
            <div class="kpi-value-row"><span class="kpi-value" style="color:var(--ds-danger)">${actionCount}</span><span class="kpi-sub">Revision Required / Expired</span></div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="tabs-bar">
          ${['Semua Dokumen', 'Active', 'Dalam Alur Persetujuan', 'Obsolete & Archived'].map(tab => `
            <button class="tab-btn ${state.docTab === tab ? 'active' : ''}" data-doc-tab="${escapeHtml(tab)}">${escapeHtml(tab)}</button>
          `).join('')}
        </div>

        <div class="filter-bar">
          <div class="filter-controls">
            <select class="select-input" id="filter-type">
              ${types.map(t => `<option value="${escapeHtml(t)}" ${state.filterType === t ? 'selected' : ''}>${escapeHtml(t)}</option>`).join('')}
            </select>
            <select class="select-input" id="filter-status">
              ${statuses.map(s => `<option value="${escapeHtml(s)}" ${state.filterStatus === s ? 'selected' : ''}>${escapeHtml(s)}</option>`).join('')}
            </select>
            <select class="select-input" id="filter-class">
              ${classes.map(c => `<option value="${escapeHtml(c)}" ${state.filterClass === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
            </select>
          </div>
          <div style="display:flex;align-items:center;gap:14px;font-size:12px;">
            <span class="text-muted">Menampilkan ${filtered.length} dari ${totalCount} dokumen</span>
            <button class="btn-link" style="font-size:12px" data-action="reset-doc-filters">Reset Filter</button>
          </div>
        </div>

        ${filtered.length === 0 ? `
          <div style="padding:48px 24px;text-align:center;">
            <div style="font-size:16px;font-weight:600;margin-bottom:6px;">Tidak ada dokumen yang sesuai filter</div>
            <p class="text-secondary" style="margin:0 0 16px;">Coba ubah kata kunci pencarian atau reset filter untuk melihat semua dokumen.</p>
            <button class="btn btn-secondary" data-action="reset-doc-filters">Reset Semua Filter</button>
          </div>
        ` : `
          <div class="table-wrap desktop-only-table">
            <table class="data-table">
              <thead>
                <tr>
                  <th>No. Dokumen</th>
                  <th>Judul &amp; Penanda</th>
                  <th>Jenis</th>
                  <th>Versi</th>
                  <th>Klasifikasi</th>
                  <th>Status</th>
                  <th>Pemilik</th>
                  <th>Pembaruan</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                ${filtered.map(doc => `
                  <tr>
                    <td>
                      <button class="btn-link doc-code" data-open-doc="${escapeHtml(doc.id)}">${escapeHtml(doc.id)}</button>
                    </td>
                    <td>
                      <div style="font-weight:600;color:var(--ds-text)">${escapeHtml(doc.title)}</div>
                      ${doc.controlledCopy ? `<div style="margin-top:4px;"><span class="badge badge-square badge-internal">Controlled Copy</span></div>` : ''}
                    </td>
                    <td>${escapeHtml(doc.type)}</td>
                    <td class="font-mono" style="font-size:12px">${escapeHtml(doc.version)}</td>
                    <td>${getClassBadge(doc.classification)}</td>
                    <td>${getStatusBadge(doc.status)}</td>
                    <td>${escapeHtml(doc.owner)}</td>
                    <td class="text-secondary" style="white-space:nowrap">${escapeHtml(doc.updated)}</td>
                    <td>
                      <button class="btn-link" data-open-doc="${escapeHtml(doc.id)}">Detail</button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          <div class="mobile-card-list">
            ${filtered.map(doc => `
              <button type="button" class="mobile-doc-card" data-open-doc="${escapeHtml(doc.id)}">
                <div class="mobile-doc-card-top">
                  <span class="doc-code">${escapeHtml(doc.id)} <span class="mobile-doc-ver">${escapeHtml(doc.version)}</span></span>
                  ${getStatusBadge(doc.status)}
                </div>
                <div class="mobile-doc-card-title">${escapeHtml(doc.title)}</div>
                <div class="mobile-doc-card-badges">
                  <span class="badge badge-square badge-draft">${escapeHtml(doc.type)} · ${escapeHtml(doc.dept)}</span>
                  ${getClassBadge(doc.classification)}
                  ${doc.controlledCopy ? `<span class="badge badge-square badge-internal">Controlled Copy</span>` : ''}
                </div>
                <div class="mobile-doc-card-footer">
                  <span class="text-muted">${escapeHtml(doc.owner)} · ${escapeHtml(doc.updated)}</span>
                  <span class="mobile-doc-card-cta">Detail ›</span>
                </div>
              </button>
            `).join('')}
          </div>
        `}
      </div>
    `;
  }

  /* ==================== VIEW: DETAIL DOKUMEN ==================== */
  function renderDetailView() {
    const doc = getDocById(state.selectedDocId);
    const isStrictly = doc.classification === 'Strictly Confidential';
    const isObsolete = doc.status === 'Obsolete' || doc.status === 'Expired';
    const lifecycleOrder = ['Draft', 'Submitted', 'Under Review', 'Approved', 'Active'];
    const currentIdx = Math.max(0, lifecycleOrder.indexOf(doc.status === 'Revision Required' ? 'Under Review' : (isObsolete ? 'Active' : doc.status)));
    const roleMeta = getRoleMeta();

    const watermarkText = isObsolete
      ? 'OBSOLETE — TIDAK BERLAKU'
      : (doc.status === 'Under Review' || doc.status === 'Submitted' ? 'UNDER REVIEW' : 'CONTROLLED COPY');

    const watermarkClass = isObsolete ? 'danger' : (doc.status === 'Under Review' ? 'warn' : '');

    return `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
        <div class="breadcrumb">
          <button class="breadcrumb-link" data-nav="tasks">Beranda</button> <span>›</span>
          <button class="breadcrumb-link" data-nav="documents">Dokumen</button> <span>›</span>
          <span class="breadcrumb-current">${escapeHtml(doc.id)}</span>
        </div>
        <button class="btn-link" data-nav="documents">${ICONS.arrowLeft} Kembali ke Daftar Dokumen</button>
      </div>

      <div class="page-header" style="margin-top:8px;">
        <div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
            <span class="badge badge-square badge-primary-soft font-mono">${escapeHtml(doc.id)}</span>
            <span class="badge badge-square badge-draft font-mono">${escapeHtml(doc.version)}</span>
            ${getStatusBadge(doc.status)}
            ${getClassBadge(doc.classification)}
          </div>
          <h1 class="page-title">${escapeHtml(doc.title)}</h1>
          <p class="page-subtitle">Departemen <strong>${escapeHtml(doc.dept)}</strong> · Pemilik <strong>${escapeHtml(doc.owner)}</strong> · Berlaku sejak ${escapeHtml(doc.effectiveDate)}</p>
        </div>
        <div class="header-actions">
          ${doc.status === 'Draft' || doc.status === 'Revision Required'
            ? `<button class="btn btn-secondary" data-action="submit-for-review" data-doc-id="${escapeHtml(doc.id)}">${ICONS.upload} Kirim untuk Review</button>`
            : `<button class="btn btn-secondary" data-action="compare-from-detail" data-doc-id="${escapeHtml(doc.id)}">${ICONS.gitCompare} Bandingkan Versi</button>`
          }
          <button class="btn btn-secondary" data-action="propose-new-version" data-doc-id="${escapeHtml(doc.id)}">${ICONS.fileText} Ajukan Versi Baru</button>
          <button class="btn btn-secondary" data-action="print-doc" data-doc-id="${escapeHtml(doc.id)}" ${isStrictly ? 'disabled title="Cetak dinonaktifkan untuk Strictly Confidential"' : ''}>${ICONS.printer} Cetak</button>
          <button class="btn btn-primary" data-action="download-doc" data-doc-id="${escapeHtml(doc.id)}" ${isStrictly ? 'disabled title="Unduh dinonaktifkan untuk Strictly Confidential"' : ''}>${ICONS.download} Unduh</button>
        </div>
      </div>

      ${isStrictly ? `
        <div class="alert-banner alert-danger">
          ${ICONS.lock}
          <div><strong>Akses Baca-Saja (Strictly Confidential):</strong> Pengunduhan dan pencetakan file PDF dinonaktifkan oleh kebijakan keamanan informasi BDx Data Centers.</div>
        </div>
      ` : ''}

      ${isObsolete ? `
        <div class="alert-banner alert-warning">
          ${ICONS.alertTriangle}
          <div><strong>Peringatan Dokumen ${escapeHtml(doc.status)}:</strong> Dokumen ini tidak lagi menjadi acuan operasional aktif. Gunakan versi terbaru yang berstatus Active.</div>
        </div>
      ` : ''}

      <div class="lifecycle-box">
        <div class="lifecycle-header">
          <span>Status Siklus Dokumen</span>
          <span>Tahap saat ini: <strong style="color:${isObsolete ? 'var(--ds-danger)' : 'var(--ds-success)'}">${escapeHtml(doc.status)}</strong></span>
        </div>
        <div class="lifecycle-steps">
          ${lifecycleOrder.map((step, i) => {
            const cls = i < currentIdx ? 'done' : (i === currentIdx ? 'current' : '');
            return `
              <div class="lifecycle-step ${cls}">
                <span class="step-dot">${i < currentIdx ? '✓' : i + 1}</span>
                <div>
                  <div style="font-weight:600;font-size:13px">${escapeHtml(step)}</div>
                  <div class="text-muted" style="font-size:11px">${escapeHtml(doc.updated)}</div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="card">
        <div class="tabs-bar">
          ${[
            { id: 'Ringkasan', label: 'Ringkasan' },
            { id: 'Versi', label: `Versi (${(doc.versions || [{ ver: doc.version }]).length})` },
            { id: 'Alur Persetujuan', label: 'Alur Persetujuan' },
            { id: 'Komentar', label: `Komentar (${(doc.comments || []).length})` },
            { id: 'Riwayat Aktivitas', label: 'Riwayat Aktivitas' }
          ].map(t => `
            <button class="tab-btn ${state.detailSubTab === t.id ? 'active' : ''}" data-detail-tab="${t.id}">${escapeHtml(t.label)}</button>
          `).join('')}
        </div>

        <div class="card-body">
          ${renderDetailTabContent(doc, watermarkText, watermarkClass, roleMeta)}
        </div>
      </div>
    `;
  }

  function renderDetailTabContent(doc, watermarkText, watermarkClass, roleMeta) {
    if (state.detailSubTab === 'Versi') {
      const versions = doc.versions || [
        { ver: doc.version, status: doc.status, date: doc.updated, author: doc.owner, note: doc.changeSummary }
      ];
      return `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;flex-wrap:wrap;gap:10px;">
          <h3 style="margin:0;font-size:15px;">Riwayat Versi Dokumen</h3>
          <button class="btn btn-secondary btn-sm" data-action="compare-from-detail" data-doc-id="${escapeHtml(doc.id)}">${ICONS.gitCompare} Bandingkan Versi</button>
        </div>
        <div class="table-wrap desktop-only-table">
          <table class="data-table">
            <thead>
              <tr><th>Versi</th><th>Status</th><th>Tanggal</th><th>Penulis</th><th>Catatan Perubahan</th></tr>
            </thead>
            <tbody>
              ${versions.map(v => `
                <tr>
                  <td class="font-mono" style="font-weight:600">${escapeHtml(v.ver)}</td>
                  <td>${getStatusBadge(v.status)}</td>
                  <td>${escapeHtml(v.date)}</td>
                  <td>${escapeHtml(v.author)}</td>
                  <td>${escapeHtml(v.note)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        <div class="mobile-card-list bordered">
          ${versions.map(v => `
            <div class="mobile-info-card">
              <div class="mobile-doc-card-top">
                <strong class="font-mono" style="color:var(--ds-primary)">${escapeHtml(v.ver)}</strong>
                ${getStatusBadge(v.status)}
              </div>
              <div class="text-secondary" style="font-size:13px;margin-top:4px;">${escapeHtml(v.note)}</div>
              <div class="text-muted" style="font-size:12px;margin-top:6px;">${escapeHtml(v.author)} · ${escapeHtml(v.date)}</div>
            </div>
          `).join('')}
        </div>
      `;
    }

    if (state.detailSubTab === 'Alur Persetujuan') {
      return `
        <h3 style="margin:0 0 12px;font-size:15px;">Rantai Persetujuan Dokumen</h3>
        <div class="meta-list" style="max-width:640px;">
          <div class="progress-card-item">
            <div style="display:flex;justify-content:space-between"><strong>1. Author / Pengaju</strong>${getStatusBadge('Approved')}</div>
            <div class="text-secondary" style="font-size:12px;margin-top:4px;">${escapeHtml(doc.owner)} · Diajukan ${escapeHtml(doc.updated)}</div>
          </div>
          <div class="progress-card-item">
            <div style="display:flex;justify-content:space-between"><strong>2. Technical Reviewer</strong>${getStatusBadge(doc.status === 'Draft' ? 'Draft' : 'Approved')}</div>
            <div class="text-secondary" style="font-size:12px;margin-top:4px;">Siti Rahmawati (Document Controller)</div>
          </div>
          <div class="progress-card-item">
            <div style="display:flex;justify-content:space-between"><strong>3. Final Approver</strong>${getStatusBadge(doc.status === 'Active' ? 'Active' : 'Under Review')}</div>
            <div class="text-secondary" style="font-size:12px;margin-top:4px;">Budi Santoso (Head of Infrastructure)</div>
          </div>
        </div>
      `;
    }

    if (state.detailSubTab === 'Komentar') {
      const comments = doc.comments || [];
      return `
        <div style="max-width:720px;">
          <h3 style="margin:0 0 14px;font-size:15px;">Diskusi &amp; Catatan Peninjauan</h3>
          ${comments.length === 0 ? `<p class="text-muted">Belum ada komentar pada dokumen ini.</p>` : comments.map(c => `
            <div class="progress-card-item">
              <div style="display:flex;justify-content:space-between;gap:8px;">
                <strong>${escapeHtml(c.author)} <span class="badge badge-draft">${escapeHtml(c.role)}</span></strong>
                <span class="text-muted" style="font-size:12px">${escapeHtml(c.time)}</span>
              </div>
              <p style="margin:8px 0 0;font-size:13px;color:var(--ds-text-secondary)">${escapeHtml(c.text)}</p>
            </div>
          `).join('')}
          <div class="form-group" style="margin-top:16px;">
            <label class="form-label">Tambah Komentar</label>
            <textarea class="textarea-input" id="detail-comment-input" placeholder="Tulis catatan atau masukan untuk pemilik dokumen...">${escapeHtml(state.newCommentText)}</textarea>
          </div>
          <button class="btn btn-primary btn-sm" data-action="post-detail-comment" data-doc-id="${escapeHtml(doc.id)}">Kirim Komentar</button>
        </div>
      `;
    }

    if (state.detailSubTab === 'Riwayat Aktivitas') {
      const logs = state.auditLogs.filter(l => l.docId.includes(doc.id)).slice(0, 8);
      return `
        <h3 style="margin:0 0 12px;font-size:15px;">Riwayat Aktivitas Terkait ${escapeHtml(doc.id)}</h3>
        ${logs.length === 0 ? `<p class="text-muted">Belum ada aktivitas terekam untuk dokumen ini pada sesi ini.</p>` : `
          <div class="table-wrap desktop-only-table">
            <table class="data-table">
              <thead><tr><th>Waktu</th><th>Pengguna</th><th>Aktivitas</th><th>IP</th><th>Hasil</th></tr></thead>
              <tbody>
                ${logs.map(l => `
                  <tr>
                    <td class="font-mono" style="font-size:12px">${escapeHtml(l.time)}</td>
                    <td>${escapeHtml(l.user)} <span class="text-muted font-mono">(${escapeHtml(l.empId)})</span></td>
                    <td>${escapeHtml(l.activity)}</td>
                    <td class="font-mono" style="font-size:12px">${escapeHtml(l.ip)}</td>
                    <td><span class="badge ${l.result === 'Berhasil' ? 'badge-active' : 'badge-rejected'}">${escapeHtml(l.result)}</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          <div class="mobile-card-list bordered">
            ${logs.map(l => `
              <div class="mobile-info-card">
                <div class="mobile-doc-card-top">
                  <strong>${escapeHtml(l.activity)}</strong>
                  <span class="badge ${l.result === 'Berhasil' ? 'badge-active' : 'badge-rejected'}">${escapeHtml(l.result)}</span>
                </div>
                <div class="text-secondary" style="font-size:12px;margin-top:4px;">${escapeHtml(l.user)} (${escapeHtml(l.empId)})</div>
                <div class="text-muted font-mono" style="font-size:11px;margin-top:4px;">${escapeHtml(l.time)} · IP ${escapeHtml(l.ip)}</div>
              </div>
            `).join('')}
          </div>
        `}
      `;
    }

    // Default: Ringkasan (Metadata + Watermarked Paper Preview)
    return `
      <div class="detail-split">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title" style="font-size:15px;">Metadata Dokumen</h3>
          </div>
          <div class="card-body">
            <div class="meta-list">
              <div class="meta-row"><span class="meta-row-label">Nomor Dokumen</span><span class="meta-row-val font-mono" style="color:var(--ds-primary)">${escapeHtml(doc.id)}</span></div>
              <div class="meta-row"><span class="meta-row-label">Jenis Dokumen</span><span class="meta-row-val">${escapeHtml(doc.type)}</span></div>
              <div class="meta-row"><span class="meta-row-label">Departemen</span><span class="meta-row-val">${escapeHtml(doc.dept)}</span></div>
              <div class="meta-row"><span class="meta-row-label">Versi Aktif</span><span class="meta-row-val font-mono">${escapeHtml(doc.version)}</span></div>
              <div class="meta-row"><span class="meta-row-label">Pemilik Dokumen</span><span class="meta-row-val">${escapeHtml(doc.owner)}</span></div>
              <div class="meta-row"><span class="meta-row-label">Tanggal Berlaku</span><span class="meta-row-val">${escapeHtml(doc.effectiveDate)}</span></div>
              <div class="meta-row"><span class="meta-row-label">Tinjauan Berikutnya</span><span class="meta-row-val">${escapeHtml(doc.nextReview || '—')}</span></div>
            </div>
            <div style="border-top:1px solid var(--ds-border-light);margin-top:14px;padding-top:14px;">
              <div class="text-secondary" style="font-size:12px;">Tag</div>
              <div class="tag-list">
                ${(doc.tags || []).map(tag => `<span class="tag-chip">${escapeHtml(tag)}</span>`).join('')}
              </div>
            </div>
            <div style="border-top:1px solid var(--ds-border-light);margin-top:14px;padding-top:14px;">
              <div class="text-secondary" style="font-size:12px;margin-bottom:4px;">Ringkasan Perubahan (${escapeHtml(doc.version)})</div>
              <div style="font-size:13px;color:var(--ds-text)">${escapeHtml(doc.changeSummary)}</div>
            </div>
          </div>
        </div>

        <div class="card" style="overflow:hidden;">
          <div class="preview-toolbar">
            <div style="display:flex;align-items:center;gap:8px;font-size:12px;">
              ${ICONS.fileText}
              <strong class="font-mono">${escapeHtml(doc.fileName || doc.id + '.pdf')}</strong>
              <span class="text-muted">· ${doc.pages || 4} halaman</span>
            </div>
            <div style="display:flex;align-items:center;gap:8px;">
              <span class="badge badge-draft">Hal 1 / ${doc.pages || 4}</span>
              <button class="icon-btn" style="width:28px;height:28px" data-action="zoom-out" title="Perkecil">${ICONS.zoomOut}</button>
              <span class="font-mono" style="font-size:12px">${state.previewZoom}%</span>
              <button class="icon-btn" style="width:28px;height:28px" data-action="zoom-in" title="Perbesar">${ICONS.zoomIn}</button>
            </div>
          </div>
          <div class="preview-canvas">
            <div class="preview-paper" style="transform:scale(${state.previewZoom / 100})">
              <div class="paper-watermark ${watermarkClass}">
                ${escapeHtml(watermarkText)}<br/>
                <span style="font-size:14px;font-weight:500;">${escapeHtml(roleMeta.empId)} · 31 Des 2026</span>
              </div>
              <div class="paper-header">
                <div class="paper-brand">
                  <img src="assets/img/bdx-logo.png" alt="BDx Data Centers" />
                  <div>
                    <div class="font-mono text-muted" style="font-size:10px;text-transform:uppercase;letter-spacing:0.6px;">${escapeHtml(doc.type)} · BDx Data Centers</div>
                    <div style="font-size:16px;font-weight:700;color:var(--ds-text)">${escapeHtml(doc.content?.subtitle || doc.title)}</div>
                  </div>
                </div>
                <div class="font-mono text-muted" style="font-size:11px;text-align:right;">
                  <div>${escapeHtml(doc.id)} · ${escapeHtml(doc.version)}</div>
                  <div>Klasifikasi: ${escapeHtml(doc.classification)}</div>
                </div>
              </div>
              <div class="paper-section">
                <h4>1. Tujuan</h4>
                <p>${escapeHtml(doc.content?.tujuan || '')}</p>
                <h4>2. Ruang Lingkup</h4>
                <p>${escapeHtml(doc.content?.lingkup || '')}</p>
                <h4>3. Prosedur Operasional</h4>
                <ol style="padding-left:18px;margin:4px 0;">
                  ${(doc.content?.steps || []).map(st => `<li>${escapeHtml(st)}</li>`).join('')}
                </ol>
              </div>
              <div class="paper-footer">
                ${escapeHtml(watermarkText)} — DILARANG MENGGANDAKAN TANPA IZIN<br/>
                ${escapeHtml(roleMeta.user)} (${escapeHtml(roleMeta.empId)}) · Zona Jakarta-DC01
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  /* ==================== VIEW: PERBANDINGAN VERSI ==================== */
  function renderCompareView() {
    const doc = getDocById(state.selectedDocId);
    return `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
        <div class="breadcrumb">
          <button class="breadcrumb-link" data-nav="tasks">Beranda</button> <span>›</span>
          <button class="breadcrumb-link" data-nav="documents">Dokumen</button> <span>›</span>
          <button class="breadcrumb-link" data-open-doc="${escapeHtml(doc.id)}">${escapeHtml(doc.id)}</button> <span>›</span>
          <span class="breadcrumb-current">Perbandingan Versi</span>
        </div>
        <button class="btn-link" data-open-doc="${escapeHtml(doc.id)}">${ICONS.arrowLeft} Kembali ke Detail Dokumen</button>
      </div>

      <div class="page-header" style="margin-top:8px;">
        <div>
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">
            <span class="badge badge-square badge-primary-soft font-mono">${escapeHtml(doc.id)}</span>
            <span class="text-secondary" style="font-size:13px">${escapeHtml(doc.type)} · Departemen ${escapeHtml(doc.dept)}</span>
          </div>
          <h1 class="page-title">Perbandingan Versi: ${escapeHtml(doc.title)}</h1>
        </div>
        <div class="header-actions">
          <select class="select-input font-mono" id="compare-left">
            <option value="v1.0" ${state.compareLeftVer === 'v1.0' ? 'selected' : ''}>v1.0 (Obsolete)</option>
            <option value="v2.0" ${state.compareLeftVer === 'v2.0' ? 'selected' : ''}>v2.0 (Obsolete)</option>
          </select>
          <span class="text-muted">vs</span>
          <select class="select-input font-mono" id="compare-right">
            <option value="v2.1" ${state.compareRightVer === 'v2.1' ? 'selected' : ''}>v2.1 (Active)</option>
          </select>
        </div>
      </div>

      <div class="card" style="margin-bottom:20px;">
        <div class="card-header">
          <h2 class="card-title">Ringkasan Perubahan (${escapeHtml(state.compareLeftVer)} ke ${escapeHtml(state.compareRightVer)})</h2>
          <div style="display:flex;gap:8px;">
            <span class="badge badge-active">+2 Penambahan</span>
            <span class="badge badge-rejected">-1 Penghapusan</span>
            <span class="badge badge-under-review">3 Metadata Diubah</span>
          </div>
        </div>
        <div class="card-body">
          <p style="margin:0;color:var(--ds-text-secondary)">${escapeHtml(doc.changeSummary)}</p>
        </div>
      </div>

      <div class="card" style="margin-bottom:20px;">
        <div class="card-header"><h2 class="card-title">Perbedaan Metadata</h2></div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>Atribut</th><th>${escapeHtml(state.compareLeftVer)} (Obsolete)</th><th>${escapeHtml(state.compareRightVer)} (Active)</th><th>Keterangan</th></tr>
            </thead>
            <tbody>
              <tr><td>Status Siklus</td><td><span class="badge badge-obsolete">Obsolete</span></td><td><span class="badge badge-active">Active</span></td><td style="color:var(--ds-orange)">Diubah</td></tr>
              <tr><td>Tanggal Berlaku</td><td class="font-mono" style="color:var(--ds-danger);text-decoration:line-through">14 Jun 2025</td><td class="font-mono" style="color:var(--ds-success)">12 Jan 2026</td><td style="color:var(--ds-orange)">Diubah</td></tr>
              <tr><td>Retensi Backup Offsite</td><td style="color:var(--ds-danger);text-decoration:line-through">30 Hari</td><td style="color:var(--ds-success)">90 Hari</td><td style="color:var(--ds-orange)">Diubah</td></tr>
              <tr><td>Klasifikasi Keamanan</td><td>${escapeHtml(doc.classification)}</td><td>${escapeHtml(doc.classification)}</td><td class="text-muted">Tidak Berubah</td></tr>
              <tr><td>Pemilik Dokumen</td><td>${escapeHtml(doc.owner)}</td><td>${escapeHtml(doc.owner)}</td><td class="text-muted">Tidak Berubah</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="diff-grid">
        <div class="card">
          <div class="card-header">
            <div><strong class="font-mono">${escapeHtml(state.compareLeftVer)}</strong> <span class="badge badge-obsolete">Obsolete</span></div>
            <span class="text-muted" style="font-size:12px;">14 Jun 2025</span>
          </div>
          <div class="card-body">
            <h4 style="margin:0 0 6px;">1. Tujuan</h4>
            <p class="text-secondary" style="margin:0 0 14px;">${escapeHtml(doc.content?.tujuan || '')}</p>
            <h4 style="margin:0 0 8px;">3. Prosedur Operasional</h4>
            <div class="diff-block diff-unchanged">3.1 Jadwal snapshot otomatis berjalan pukul 01:00 WIB pada klaster produksi.</div>
            <div class="diff-block diff-removed">3.2 Replikasi offsite ke DRC disimpan selama 30 hari kalender tanpa verifikasi checksum otomatis.</div>
          </div>
        </div>
        <div class="card">
          <div class="card-header">
            <div><strong class="font-mono">${escapeHtml(state.compareRightVer)}</strong> <span class="badge badge-active">Active</span></div>
            <span class="text-muted" style="font-size:12px;">12 Jan 2026</span>
          </div>
          <div class="card-body">
            <h4 style="margin:0 0 6px;">1. Tujuan</h4>
            <p class="text-secondary" style="margin:0 0 14px;">${escapeHtml(doc.content?.tujuan || '')}</p>
            <h4 style="margin:0 0 8px;">3. Prosedur Operasional</h4>
            <div class="diff-block diff-unchanged">3.1 Jadwal snapshot otomatis berjalan pukul 01:00 WIB pada klaster produksi.</div>
            <div class="diff-block diff-added">3.2 Verifikasi integritas checksum snapshot wajib dijalankan otomatis sebelum replikasi DRC pukul 05:00 WIB.</div>
            <div class="diff-block diff-added">3.3 Retensi salinan backup offsite di DRC ditetapkan selama 90 hari kalender.</div>
          </div>
        </div>
      </div>
    `;
  }

  /* ==================== VIEW: UNGGAH DOKUMEN (WIZARD) ==================== */
  function generatePreviewDocId() {
    const typeCodeMap = {
      'SOP': 'SOP',
      'MOP': 'MOP',
      'Runbook': 'RBK',
      'Kebijakan': 'POL',
      'Panduan Teknis': 'GDE'
    };
    const deptCodeMap = {
      'IT': 'IT',
      'Network': 'NET',
      'Security': 'SEC',
      'Facility': 'FAC',
      'HR': 'HR'
    };
    const t = typeCodeMap[state.wizard.type] || 'SOP';
    const d = deptCodeMap[state.wizard.dept] || 'IT';
    const nextNum = String(state.documents.length + 31).padStart(3, '0');
    return `DC-${t}-${d}-${nextNum}`;
  }

  function renderUploadView() {
    const steps = [
      { num: 1, title: 'Langkah 1', sub: 'Jenis & Klasifikasi' },
      { num: 2, title: 'Langkah 2', sub: 'Metadata Dokumen' },
      { num: 3, title: 'Langkah 3', sub: 'Unggah Berkas' },
      { num: 4, title: 'Langkah 4', sub: 'Alur & Ringkasan' }
    ];
    const generatedId = generatePreviewDocId();

    return `
      <div class="breadcrumb">
        <button class="breadcrumb-link" data-nav="tasks">Beranda</button> <span>›</span>
        <button class="breadcrumb-link" data-nav="documents">Dokumen</button> <span>›</span>
        <span class="breadcrumb-current">Unggah Dokumen</span>
      </div>
      <div class="page-header">
        <div>
          <h1 class="page-title">Unggah Dokumen</h1>
          <p class="page-subtitle">Ikuti 4 langkah di bawah untuk mendaftarkan dokumen terkendali baru ke repositori BDx Data Centers.</p>
        </div>
      </div>

      <div class="wizard-steps">
        ${steps.map(s => {
          const cls = s.num < state.wizardStep ? 'done' : (s.num === state.wizardStep ? 'active' : '');
          return `
            <button class="wizard-step ${cls}" data-wizard-jump="${s.num}">
              <span class="wizard-step-num">${s.num < state.wizardStep ? '✓' : s.num}</span>
              <div>
                <div style="font-size:12px;font-weight:600">${s.title}</div>
                <div class="text-muted" style="font-size:12px">${s.sub}</div>
              </div>
            </button>
          `;
        }).join('')}
      </div>

      <div class="card">
        <div class="card-body">
          ${renderWizardBody(generatedId)}
          <div class="wizard-footer-actions">
            <button class="btn btn-secondary" data-action="wizard-prev" ${state.wizardStep === 1 ? 'disabled' : ''}>${ICONS.arrowLeft} Sebelumnya</button>
            <div class="wizard-footer-right">
              <button class="btn btn-secondary" data-action="wizard-save-draft">Simpan sebagai Draft</button>
              ${state.wizardStep < 4
                ? `<button class="btn btn-primary" data-action="wizard-next">Lanjutkan ${ICONS.arrowRight}</button>`
                : `<button class="btn btn-primary" data-action="wizard-submit">${ICONS.checkCircle} Kirim untuk Persetujuan</button>`
              }
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderWizardBody(generatedId) {
    if (state.wizardStep === 1) {
      const classes = [
        { name: 'Internal', badge: 'badge-internal', desc: 'Dapat diakses oleh seluruh karyawan melalui jaringan internal.' },
        { name: 'Confidential', badge: 'badge-confidential', desc: 'Terbatas untuk departemen atau pemangku kepentingan terkait.' },
        { name: 'Highly Confidential', badge: 'badge-highly', desc: 'Akses khusus dengan persetujuan kepala departemen.' },
        { name: 'Strictly Confidential', badge: 'badge-strictly', desc: 'Hanya baca di layar; unduh dan cetak dinonaktifkan.' }
      ];
      return `
        <h2 style="margin:0 0 4px;font-size:18px;">1. Jenis Dokumen, Departemen &amp; Klasifikasi</h2>
        <p class="text-secondary" style="margin:0 0 16px;">Nomor dokumen terkendali akan dibuat secara otomatis berdasarkan pilihan Anda.</p>

        <div class="alert-banner alert-info" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
          <div>
            <strong>Pratinjau Nomor Dokumen Otomatis</strong><br/>
            <span style="font-size:12px;">Nomor resmi dikunci saat dokumen disimpan sebagai Draft atau dikirim.</span>
          </div>
          <span class="badge badge-square badge-primary-soft font-mono" style="font-size:14px;padding:6px 12px;">${escapeHtml(generatedId)}</span>
        </div>

        <div class="form-grid-2">
          <div class="form-group">
            <label class="form-label">Jenis Dokumen *</label>
            <select class="select-input" id="wiz-type">
              ${['SOP', 'MOP', 'Runbook', 'Kebijakan', 'Panduan Teknis'].map(t => `
                <option value="${escapeHtml(t)}" ${state.wizard.type === t ? 'selected' : ''}>${escapeHtml(t)}</option>
              `).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Departemen *</label>
            <select class="select-input" id="wiz-dept">
              ${['IT', 'Network', 'Security', 'Facility', 'HR'].map(d => `
                <option value="${escapeHtml(d)}" ${state.wizard.dept === d ? 'selected' : ''}>${escapeHtml(d)}</option>
              `).join('')}
            </select>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Klasifikasi Keamanan *</label>
          <div class="radio-card-grid">
            ${classes.map(c => `
              <button type="button" class="radio-card ${state.wizard.classification === c.name ? 'selected' : ''}" data-wiz-class="${escapeHtml(c.name)}">
                <input type="radio" ${state.wizard.classification === c.name ? 'checked' : ''} tabindex="-1" style="margin-top:3px;" />
                <div>
                  <span class="badge badge-square ${c.badge}">${c.name === 'Strictly Confidential' ? ICONS.lock : ''}${escapeHtml(c.name)}</span>
                  <div class="text-secondary" style="font-size:12px;margin-top:6px;">${escapeHtml(c.desc)}</div>
                </div>
              </button>
            `).join('')}
          </div>
        </div>
      `;
    }

    if (state.wizardStep === 2) {
      const err = state.wizardErrors;
      const roleMeta = getRoleMeta();
      return `
        <h2 style="margin:0 0 4px;font-size:18px;">2. Metadata Dokumen</h2>
        <p class="text-secondary" style="margin:0 0 18px;">Lengkapi informasi identitas dan ringkasan perubahan untuk <strong class="font-mono">${escapeHtml(generatedId)}</strong>.</p>

        <div class="form-group">
          <label class="form-label">Judul Dokumen *</label>
          <input class="text-input ${err.title ? 'error' : ''}" id="wiz-title" placeholder="Contoh: Prosedur Pemeliharaan Generator Cadangan Hall-A" value="${escapeHtml(state.wizard.title)}" />
          ${err.title ? `<span class="form-error">${escapeHtml(err.title)}</span>` : ''}
        </div>

        <div class="form-grid-2">
          <div class="form-group">
            <label class="form-label">Pemilik Dokumen *</label>
            <input class="text-input ${err.owner ? 'error' : ''}" id="wiz-owner" placeholder="Nama pemilik dokumen" value="${escapeHtml(state.wizard.owner || roleMeta.user)}" />
            ${err.owner ? `<span class="form-error">${escapeHtml(err.owner)}</span>` : ''}
          </div>
          <div class="form-group">
            <label class="form-label">Target Tanggal Berlaku</label>
            <input type="date" class="text-input" id="wiz-effective" value="${escapeHtml(state.wizard.effectiveDate)}" />
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Tag Pencarian (pisahkan dengan koma)</label>
          <input class="text-input" id="wiz-tags" value="${escapeHtml(state.wizard.tags)}" />
        </div>

        <div class="form-group">
          <label class="form-label">Ringkasan Perubahan / Tujuan Dokumen *</label>
          <textarea class="textarea-input ${err.changeSummary ? 'error' : ''}" id="wiz-summary" placeholder="Jelaskan ringkasan isi atau pembaruan utama pada dokumen ini...">${escapeHtml(state.wizard.changeSummary)}</textarea>
          ${err.changeSummary ? `<span class="form-error">${escapeHtml(err.changeSummary)}</span>` : ''}
        </div>
      `;
    }

    if (state.wizardStep === 3) {
      return `
        <h2 style="margin:0 0 4px;font-size:18px;">3. Unggah Berkas Dokumen</h2>
        <p class="text-secondary" style="margin:0 0 18px;">Unggah berkas PDF terkendali (maks. 25 MB). Sistem akan menyisipkan header &amp; watermark otomatis.</p>

        ${!state.wizard.fileName ? `
          <div class="upload-dropzone">
            <div style="color:var(--ds-primary);margin-bottom:8px;">${ICONS.upload}</div>
            <div style="font-weight:600;margin-bottom:4px;">Pilih berkas PDF dokumen untuk diunggah</div>
            <div class="text-muted" style="font-size:12px;margin-bottom:14px;">Format yang didukung: .pdf, .docx · Maksimal 25 MB</div>
            <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
              <label class="btn btn-primary" style="cursor:pointer;">
                Pilih Berkas dari Komputer
                <input type="file" id="wiz-file-input" accept=".pdf,.doc,.docx" style="display:none;" />
              </label>
              <button type="button" class="btn btn-secondary" data-action="wiz-simulate-file">Gunakan Contoh Berkas (${escapeHtml(generatedId)}.pdf)</button>
            </div>
            ${state.wizardErrors.file ? `<div class="form-error" style="margin-top:10px;">${escapeHtml(state.wizardErrors.file)}</div>` : ''}
          </div>
        ` : `
          <div class="progress-card-item">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
              <div style="display:flex;align-items:center;gap:10px;">
                <div class="kpi-icon-box" style="background:var(--ds-primary-soft);color:var(--ds-primary)">${ICONS.fileText}</div>
                <div>
                  <div class="font-mono" style="font-weight:600;">${escapeHtml(state.wizard.fileName)}</div>
                  <div class="text-muted" style="font-size:12px;">${escapeHtml(state.wizard.fileSize)} · ${state.wizardUploading ? `Mengunggah ${state.wizardUploadProgress}%...` : 'Siap dikirim'}</div>
                </div>
              </div>
              <button type="button" class="btn btn-outline-danger btn-sm" data-action="wiz-confirm-delete-file">${ICONS.trash} Hapus Berkas</button>
            </div>
            <div style="height:6px;background:var(--ds-subtle);border-radius:999px;margin-top:12px;overflow:hidden;">
              <div style="height:100%;width:${state.wizardUploadProgress}%;background:${state.wizardUploadProgress === 100 ? 'var(--ds-success)' : 'var(--ds-primary)'};transition:width 0.2s ease;"></div>
            </div>
          </div>
        `}
      `;
    }

    // Step 4
    const roleMeta = getRoleMeta();
    return `
      <h2 style="margin:0 0 4px;font-size:18px;">4. Alur Persetujuan &amp; Ringkasan</h2>
      <p class="text-secondary" style="margin:0 0 18px;">Periksa kembali seluruh data sebelum mengirimkan dokumen ke antrean peninjauan.</p>

      <div class="form-grid-2">
        <div class="progress-card-item">
          <h3 style="margin:0 0 12px;font-size:14px;">Ringkasan Dokumen</h3>
          <div class="meta-list">
            <div class="meta-row"><span class="meta-row-label">Nomor Dokumen</span><span class="meta-row-val font-mono">${escapeHtml(generatedId)}</span></div>
            <div class="meta-row"><span class="meta-row-label">Judul</span><span class="meta-row-val">${escapeHtml(state.wizard.title || 'Dokumen Baru')}</span></div>
            <div class="meta-row"><span class="meta-row-label">Jenis &amp; Departemen</span><span class="meta-row-val">${escapeHtml(state.wizard.type)} · ${escapeHtml(state.wizard.dept)}</span></div>
            <div class="meta-row"><span class="meta-row-label">Klasifikasi</span><span class="meta-row-val">${getClassBadge(state.wizard.classification)}</span></div>
            <div class="meta-row"><span class="meta-row-label">Pemilik</span><span class="meta-row-val">${escapeHtml(state.wizard.owner || roleMeta.user)}</span></div>
            <div class="meta-row"><span class="meta-row-label">Berkas</span><span class="meta-row-val font-mono">${escapeHtml(state.wizard.fileName || '-')}</span></div>
          </div>
        </div>
        <div class="progress-card-item">
          <h3 style="margin:0 0 12px;font-size:14px;">Alur Persetujuan Otomatis</h3>
          <div class="meta-list">
            <div class="meta-row"><span class="meta-row-label">1. Pengaju (Author)</span><span class="meta-row-val">${escapeHtml(state.wizard.owner || roleMeta.user)}</span></div>
            <div class="meta-row"><span class="meta-row-label">2. Document Controller</span><span class="meta-row-val">Siti Rahmawati</span></div>
            <div class="meta-row"><span class="meta-row-label">3. Final Approver</span><span class="meta-row-val">Budi Santoso</span></div>
          </div>
        </div>
      </div>
    `;
  }

  /* ==================== VIEW: PERSETUJUAN (REVIEW / APPROVAL) ==================== */
  function renderApprovalView() {
    const queue = getPendingApprovalDocs();
    const doc = queue.find(d => d.id === state.approvalDocId) || queue[0] || getDocById(state.approvalDocId);
    const roleMeta = getRoleMeta();
    const isSelfReview = doc.owner === roleMeta.user;

    return `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
        <div class="breadcrumb">
          <button class="breadcrumb-link" data-nav="tasks">Beranda</button> <span>›</span>
          <span>Persetujuan</span> <span>›</span>
          <span class="breadcrumb-current">${escapeHtml(doc.id)}</span>
        </div>
        <button class="btn-link" data-nav="tasks">${ICONS.arrowLeft} Kembali ke Tugas Saya</button>
      </div>

      <div class="page-header" style="margin-top:8px;">
        <div>
          <h1 class="page-title">Tinjauan &amp; Persetujuan Dokumen</h1>
        </div>
        ${queue.length > 0 ? `
          <div class="header-actions approval-queue-controls">
            <span class="text-secondary" style="font-size:12px;">Antrean (${queue.length}):</span>
            <select class="select-input font-mono" id="approval-queue-select">
              ${queue.map(q => `<option value="${escapeHtml(q.id)}" ${q.id === doc.id ? 'selected' : ''}>${escapeHtml(q.id)} — ${escapeHtml(q.title)}</option>`).join('')}
            </select>
          </div>
        ` : ''}
      </div>

      ${isSelfReview ? `
        <div class="alert-banner alert-warning">
          ${ICONS.alertTriangle}
          <div><strong>Peringatan Penulis:</strong> Anda tercatat sebagai pemilik/pengaju dokumen ini. Pastikan peninjau independen memverifikasi perubahan sebelum persetujuan akhir.</div>
        </div>
      ` : ''}

      <div class="review-split">
        <div class="card" style="overflow:hidden;">
          <div class="preview-toolbar">
            <div style="display:flex;align-items:center;gap:8px;font-size:12px;">
              ${ICONS.fileText}
              <strong class="font-mono">${escapeHtml(doc.fileName || doc.id + '_review.pdf')}</strong>
              <span class="text-muted">· ${doc.pages || 6} halaman</span>
            </div>
            <div style="display:flex;align-items:center;gap:8px;">
              <span class="badge badge-draft">Hal 1 / ${doc.pages || 6}</span>
              <button class="icon-btn" style="width:28px;height:28px" data-action="zoom-out">${ICONS.zoomOut}</button>
              <span class="font-mono" style="font-size:12px">${state.previewZoom}%</span>
              <button class="icon-btn" style="width:28px;height:28px" data-action="zoom-in">${ICONS.zoomIn}</button>
            </div>
          </div>
          <div class="preview-canvas">
            <div class="preview-paper" style="transform:scale(${state.previewZoom / 100})">
              <div class="paper-watermark warn">
                ${escapeHtml(doc.status.toUpperCase())}<br/>
                <span style="font-size:14px;font-weight:500;">${escapeHtml(roleMeta.empId)}</span>
              </div>
              <div class="paper-header">
                <div class="paper-brand">
                  <img src="assets/img/bdx-logo.png" alt="BDx Data Centers" />
                  <div>
                    <div class="font-mono text-muted" style="font-size:10px;text-transform:uppercase;">${escapeHtml(doc.type)} INTERNAL</div>
                    <div style="font-size:16px;font-weight:700;">${escapeHtml(doc.content?.subtitle || doc.title)}</div>
                  </div>
                </div>
                <div class="font-mono text-muted" style="font-size:11px;text-align:right;">
                  <div>${escapeHtml(doc.id)} · ${escapeHtml(doc.version)}</div>
                  <div>Klasifikasi: ${escapeHtml(doc.classification)}</div>
                </div>
              </div>
              <div class="paper-section">
                <h4>1. Latar Belakang &amp; Tujuan</h4>
                <p>${escapeHtml(doc.content?.tujuan || '')}</p>
                <h4>2. Ketentuan Umum</h4>
                <p>${escapeHtml(doc.content?.lingkup || '')}</p>
                <h4>3. Rincian Implementasi</h4>
                <ol style="padding-left:18px;margin:4px 0;">
                  ${(doc.content?.steps || []).map(st => `<li>${escapeHtml(st)}</li>`).join('')}
                </ol>
              </div>
              <div class="paper-footer">
                BDx Data Centers · Dokumen Tinjauan (${escapeHtml(doc.id)})
              </div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-body">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
              <span class="badge badge-square badge-primary-soft font-mono">${escapeHtml(doc.id)}</span>
              <span class="badge badge-square badge-draft font-mono">${escapeHtml(doc.version)}</span>
              ${getStatusBadge(doc.status)}
              ${getClassBadge(doc.classification)}
            </div>
            <h2 style="margin:0 0 14px;font-size:18px;">${escapeHtml(doc.title)}</h2>

            <div class="form-grid-2" style="margin-bottom:14px;">
              <div>
                <div class="text-muted" style="font-size:12px;">Penulis / Pengaju</div>
                <div style="font-weight:600">${escapeHtml(doc.owner)} (${escapeHtml(doc.dept)})</div>
              </div>
              <div>
                <div class="text-muted" style="font-size:12px;">Batas Waktu</div>
                <div style="font-weight:600">${escapeHtml(doc.nextReview || doc.updated)}</div>
              </div>
            </div>

            <div class="progress-card-item" style="background:var(--ds-canvas);margin-bottom:16px;">
              <strong>Ringkasan Perubahan:</strong> ${escapeHtml(doc.changeSummary)}
            </div>

            <div class="form-group">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <label class="form-label">Komentar Peninjauan</label>
                <span class="text-muted" style="font-size:11px;">Wajib diisi untuk Minta Revisi &amp; Tolak</span>
              </div>
              <textarea class="textarea-input ${state.reviewError ? 'error' : ''}" id="review-comment-input" placeholder="Tulis catatan persetujuan, poin revisi yang diperlukan, atau alasan penolakan...">${escapeHtml(state.reviewComment)}</textarea>
              ${state.reviewError ? `<span class="form-error">${escapeHtml(state.reviewError)}</span>` : ''}
            </div>

            <button class="btn btn-primary" style="width:100%;margin-bottom:10px;" data-action="review-decision" data-decision="Active" data-doc-id="${escapeHtml(doc.id)}">
              ${ICONS.checkCircle} Setujui &amp; Publikasikan
            </button>
            <div class="form-grid-2" style="gap:10px;">
              <button class="btn btn-outline-warning" data-action="review-decision" data-decision="Revision Required" data-doc-id="${escapeHtml(doc.id)}">
                ${ICONS.rotateCcw} Minta Revisi
              </button>
              <button class="btn btn-outline-danger" data-action="review-decision" data-decision="Rejected" data-doc-id="${escapeHtml(doc.id)}">
                ${ICONS.xCircle} Tolak
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  /* ==================== VIEW: NOTIFIKASI ==================== */
  function renderNotificationsView() {
    const groups = ['Hari Ini', 'Sebelumnya'];
    return `
      <div class="breadcrumb">
        <button class="breadcrumb-link" data-nav="tasks">Beranda</button> <span>›</span> <span class="breadcrumb-current">Notifikasi</span>
      </div>
      <div class="page-header">
        <div>
          <h1 class="page-title">Notifikasi</h1>
          <p class="page-subtitle">Pantau permintaan persetujuan, revisi dokumen, dan pengingat kedaluwarsa secara real-time.</p>
        </div>
        <button class="btn btn-secondary" data-action="mark-all-read">${ICONS.checkCircle} Tandai Semua Sudah Dibaca</button>
      </div>

      ${groups.map(group => {
        const items = state.notifications.filter(n => n.group === group);
        return `
          <h3 style="margin:20px 0 10px;font-size:15px;">${group}</h3>
          <div class="card">
            ${items.map(n => `
              <div class="task-row notification-row" style="cursor:pointer;" data-notif-id="${escapeHtml(n.id)}">
                <div class="notif-main">
                  <div class="kpi-icon-box" style="background:${n.unread ? 'var(--ds-primary-soft)' : 'var(--ds-subtle)'};color:${n.unread ? 'var(--ds-primary)' : 'var(--ds-text-muted)'}">
                    ${n.type === 'approval' ? ICONS.userCheck : (n.type === 'revision' ? ICONS.rotateCcw : ICONS.bell)}
                  </div>
                  <div class="notif-copy">
                    <div style="font-weight:600;color:var(--ds-text)">
                      ${n.unread ? `<span style="color:var(--ds-primary);margin-right:4px;">●</span>` : ''}${escapeHtml(n.title)}
                    </div>
                    <div class="text-secondary" style="font-size:13px;margin-top:2px;">${escapeHtml(n.desc)}</div>
                  </div>
                </div>
                <span class="text-muted notif-time">${escapeHtml(n.time)}</span>
              </div>
            `).join('')}
          </div>
        `;
      }).join('')}
    `;
  }

  /* ==================== VIEW: LAPORAN ==================== */
  function renderReportsView() {
    const total = state.documents.length;
    const active = state.documents.filter(d => d.status === 'Active').length;
    const complianceRate = Math.round((active / Math.max(1, total)) * 100);
    const deptCounts = ['IT', 'Network', 'Security', 'Facility', 'HR'].map(d => ({
      name: d,
      count: state.documents.filter(doc => doc.dept === d).length
    }));

    return `
      <div class="breadcrumb">
        <button class="breadcrumb-link" data-nav="tasks">Beranda</button> <span>›</span> <span class="breadcrumb-current">Laporan</span>
      </div>
      <div class="page-header">
        <div>
          <h1 class="page-title">Laporan Kepatuhan &amp; Siklus Dokumen</h1>
          <p class="page-subtitle">Ringkasan distribusi dokumen terkendali per departemen, klasifikasi keamanan, dan status tinjauan.</p>
        </div>
        <button class="btn btn-secondary" data-action="export-docs">${ICONS.download} Ekspor Laporan (CSV)</button>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card"><div><div class="kpi-label">Rasio Dokumen Active</div><div class="kpi-value" style="color:var(--ds-success)">${complianceRate}%</div></div></div>
        <div class="kpi-card"><div><div class="kpi-label">Total Dokumen Terkendali</div><div class="kpi-value">${total}</div></div></div>
        <div class="kpi-card"><div><div class="kpi-label">Controlled Copy Aktif</div><div class="kpi-value" style="color:var(--ds-primary)">${state.documents.filter(d => d.controlledCopy).length}</div></div></div>
        <div class="kpi-card"><div><div class="kpi-label">Perlu Tinjauan Berkala</div><div class="kpi-value" style="color:var(--ds-danger)">${state.documents.filter(d => d.expiryBadge).length}</div></div></div>
      </div>

      <div class="dashboard-grid-2">
        <div class="card">
          <div class="card-header"><h2 class="card-title">Distribusi Dokumen per Departemen</h2></div>
          <div class="card-body">
            ${deptCounts.map(dc => {
              const pct = Math.round((dc.count / Math.max(1, total)) * 100);
              return `
                <div style="margin-bottom:14px;">
                  <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px;">
                    <strong>${escapeHtml(dc.name)}</strong>
                    <span class="text-secondary">${dc.count} dokumen (${pct}%)</span>
                  </div>
                  <div style="height:8px;background:var(--ds-subtle);border-radius:999px;overflow:hidden;">
                    <div style="height:100%;width:${pct}%;background:var(--ds-primary);border-radius:999px;"></div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="card">
          <div class="card-header"><h2 class="card-title">Distribusi Klasifikasi Keamanan</h2></div>
          <div class="card-body">
            ${['Internal', 'Confidential', 'Highly Confidential', 'Strictly Confidential'].map(cls => {
              const cnt = state.documents.filter(d => d.classification === cls).length;
              return `
                <div class="progress-card-item" style="display:flex;justify-content:space-between;align-items:center;">
                  ${getClassBadge(cls)}
                  <strong>${cnt} dokumen</strong>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  }

  /* ==================== VIEW: AUDIT LOG ==================== */
  function renderAuditView() {
    const users = ['Semua Pengguna', ...new Set(state.auditLogs.map(l => l.user))];
    const activities = ['Semua Aktivitas', ...new Set(state.auditLogs.map(l => l.activity))];

    const filteredLogs = state.auditLogs.filter(l => {
      if (state.auditUserFilter !== 'Semua Pengguna' && l.user !== state.auditUserFilter) return false;
      if (state.auditActivityFilter !== 'Semua Aktivitas' && l.activity !== state.auditActivityFilter) return false;
      if (state.auditDocFilter.trim() && !l.docId.toLowerCase().includes(state.auditDocFilter.trim().toLowerCase())) return false;
      return true;
    });

    return `
      <div class="breadcrumb">
        <button class="breadcrumb-link" data-nav="tasks">Beranda</button> <span>›</span> <span class="breadcrumb-current">Audit Log</span>
      </div>
      <div class="page-header">
        <div>
          <h1 class="page-title">Audit Log Sistem</h1>
        </div>
        <button class="btn btn-secondary" data-action="export-audit">${ICONS.download} Ekspor Log (CSV)</button>
      </div>

      <div class="alert-banner alert-info">
        ${ICONS.lock}
        <div>
          <strong>Catatan ini tidak dapat diubah atau dihapus</strong><br/>
          <span style="font-size:12px;">Seluruh jejak aktivitas tersimpan secara permanen (immutable) untuk keperluan audit kepatuhan internal dan eksternal.</span>
        </div>
      </div>

      <div class="card" style="margin-bottom:16px;">
        <div class="card-body">
          <div class="form-grid-3">
            <div class="form-group" style="margin-bottom:0">
              <label class="form-label">Pengguna</label>
              <select class="select-input" id="audit-user-filter">
                ${users.map(u => `<option value="${escapeHtml(u)}" ${state.auditUserFilter === u ? 'selected' : ''}>${escapeHtml(u)}</option>`).join('')}
              </select>
            </div>
            <div class="form-group" style="margin-bottom:0">
              <label class="form-label">Jenis Aktivitas</label>
              <select class="select-input" id="audit-activity-filter">
                ${activities.map(a => `<option value="${escapeHtml(a)}" ${state.auditActivityFilter === a ? 'selected' : ''}>${escapeHtml(a)}</option>`).join('')}
              </select>
            </div>
            <div class="form-group" style="margin-bottom:0">
              <label class="form-label">Dokumen</label>
              <input class="text-input" id="audit-doc-filter" placeholder="Nomor dokumen..." value="${escapeHtml(state.auditDocFilter)}" />
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <span style="font-size:13px;">Menampilkan <strong>${filteredLogs.length}</strong> entri log</span>
          <span class="text-muted" style="font-size:12px;">Mode baca-saja (Read-only)</span>
        </div>
        <div class="table-wrap desktop-only-table">
          <table class="data-table">
            <thead>
              <tr><th>Waktu</th><th>Pengguna</th><th>Aktivitas</th><th>Dokumen</th><th>Alamat IP</th><th>Hasil</th></tr>
            </thead>
            <tbody>
              ${filteredLogs.map(l => `
                <tr>
                  <td class="font-mono" style="font-size:12px;white-space:nowrap">${escapeHtml(l.time)}</td>
                  <td><strong>${escapeHtml(l.user)}</strong> <span class="font-mono text-muted" style="font-size:12px">(${escapeHtml(l.empId)})</span></td>
                  <td>${escapeHtml(l.activity)}</td>
                  <td class="font-mono" style="font-size:12px;color:var(--ds-primary)">${escapeHtml(l.docId)}</td>
                  <td class="font-mono" style="font-size:12px">${escapeHtml(l.ip)}</td>
                  <td><span class="badge ${l.result === 'Berhasil' ? 'badge-active' : 'badge-rejected'}">${escapeHtml(l.result)}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        <div class="mobile-card-list">
          ${filteredLogs.map(l => `
            <div class="mobile-doc-card static">
              <div class="mobile-doc-card-top">
                <strong style="font-size:13px;color:var(--ds-text)">${escapeHtml(l.activity)}</strong>
                <span class="badge ${l.result === 'Berhasil' ? 'badge-active' : 'badge-rejected'}">${escapeHtml(l.result)}</span>
              </div>
              <div style="font-size:12px;color:var(--ds-text-secondary);margin-top:4px;">
                <strong>${escapeHtml(l.user)}</strong> <span class="font-mono text-muted">(${escapeHtml(l.empId)})</span>
              </div>
              <div class="mobile-doc-card-footer" style="margin-top:8px;">
                <span class="font-mono" style="font-size:11px;color:var(--ds-primary)">${escapeHtml(l.docId)}</span>
                <span class="font-mono text-muted" style="font-size:11px">${escapeHtml(l.ip)}</span>
              </div>
              <div class="font-mono text-muted" style="font-size:11px;margin-top:4px;">${escapeHtml(l.time)}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  /* ==================== VIEW: ADMINISTRASI ==================== */
  function renderAdminView() {
    const tabs = ['Pengguna & Role', 'Departemen', 'Jenis Dokumen', 'Template Alur Persetujuan', 'Delegasi Approver', 'Pengaturan Sistem'];
    return `
      <div class="breadcrumb">
        <button class="breadcrumb-link" data-nav="tasks">Beranda</button> <span>›</span> <span class="breadcrumb-current">Administrasi</span>
      </div>
      <div class="page-header">
        <div>
          <h1 class="page-title">Administrasi Sistem</h1>
          <p class="page-subtitle">Kelola pengguna, peran, departemen, jenis dokumen, template alur persetujuan, delegasi, dan kebijakan sistem.</p>
        </div>
        <span class="badge badge-primary-soft" style="padding:6px 12px;">${ICONS.lock} Khusus Administrator</span>
      </div>

      <div class="card">
        <div class="tabs-bar">
          ${tabs.map(t => `<button class="tab-btn ${state.adminTab === t ? 'active' : ''}" data-admin-tab="${escapeHtml(t)}">${escapeHtml(t)}</button>`).join('')}
        </div>
        <div class="card-body">
          ${renderAdminTabBody()}
        </div>
      </div>
    `;
  }

  function renderAdminTabBody() {
    if (state.adminTab === 'Departemen') {
      return `
        <h3 style="margin:0 0 12px;">Daftar Departemen</h3>
        <div class="table-wrap desktop-only-table"><table class="data-table">
          <thead><tr><th>Kode</th><th>Nama Departemen</th><th>Kepala Departemen</th><th>Jumlah Dokumen</th></tr></thead>
          <tbody>
            ${DATA.departments.map(d => `<tr><td class="font-mono"><strong>${escapeHtml(d.code)}</strong></td><td>${escapeHtml(d.name)}</td><td>${escapeHtml(d.head)}</td><td>${d.docs}</td></tr>`).join('')}
          </tbody>
        </table></div>
        <div class="mobile-card-list bordered">
          ${DATA.departments.map(d => `
            <div class="mobile-info-card">
              <div class="mobile-doc-card-top">
                <span class="badge badge-square badge-primary-soft font-mono">${escapeHtml(d.code)}</span>
                <span class="text-secondary" style="font-size:12px;"><strong>${d.docs}</strong> dokumen</span>
              </div>
              <div style="font-weight:600;margin-top:6px;">${escapeHtml(d.name)}</div>
              <div class="text-muted" style="font-size:12px;margin-top:2px;">Kepala: ${escapeHtml(d.head)}</div>
            </div>
          `).join('')}
        </div>
      `;
    }

    if (state.adminTab === 'Jenis Dokumen') {
      return `
        <h3 style="margin:0 0 12px;">Konfigurasi Jenis Dokumen &amp; Penomoran</h3>
        <div class="table-wrap desktop-only-table"><table class="data-table">
          <thead><tr><th>Kode</th><th>Jenis Dokumen</th><th>Pola Nomor Otomatis</th><th>Siklus Tinjauan</th></tr></thead>
          <tbody>
            ${DATA.docTypes.map(dt => `<tr><td class="font-mono"><strong>${escapeHtml(dt.code)}</strong></td><td>${escapeHtml(dt.name)}</td><td class="font-mono">${escapeHtml(dt.prefix)}</td><td>${escapeHtml(dt.reviewCycle)}</td></tr>`).join('')}
          </tbody>
        </table></div>
        <div class="mobile-card-list bordered">
          ${DATA.docTypes.map(dt => `
            <div class="mobile-info-card">
              <div class="mobile-doc-card-top">
                <span class="badge badge-square badge-primary-soft font-mono">${escapeHtml(dt.code)}</span>
                <span class="badge badge-draft">${escapeHtml(dt.reviewCycle)}</span>
              </div>
              <div style="font-weight:600;margin-top:6px;">${escapeHtml(dt.name)}</div>
              <div class="font-mono text-muted" style="font-size:11px;margin-top:4px;word-break:break-all;">${escapeHtml(dt.prefix)}</div>
            </div>
          `).join('')}
        </div>
      `;
    }

    if (state.adminTab === 'Template Alur Persetujuan') {
      return `
        <h3 style="margin:0 0 12px;">Template Alur Persetujuan</h3>
        ${DATA.approvalTemplates.map(tpl => `
          <div class="progress-card-item">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
              <strong>${escapeHtml(tpl.name)}</strong>
              <span class="badge badge-submitted">SLA: ${escapeHtml(tpl.sla)}</span>
            </div>
            <div class="text-secondary" style="font-size:13px;margin-top:6px;">${escapeHtml(tpl.steps)}</div>
          </div>
        `).join('')}
      `;
    }

    if (state.adminTab === 'Delegasi Approver') {
      return `
        <h3 style="margin:0 0 12px;">Delegasi Persetujuan</h3>
        <div class="table-wrap desktop-only-table"><table class="data-table">
          <thead><tr><th>Pemberi Delegasi</th><th>Penerima Delegasi</th><th>Periode</th><th>Alasan</th><th>Status</th></tr></thead>
          <tbody>
            ${DATA.delegations.map(del => `
              <tr>
                <td>${escapeHtml(del.from)}</td>
                <td>${escapeHtml(del.to)}</td>
                <td>${escapeHtml(del.period)}</td>
                <td>${escapeHtml(del.reason)}</td>
                <td><span class="badge ${del.active ? 'badge-active' : 'badge-draft'}">${del.active ? 'Aktif' : 'Terjadwal'}</span></td>
              </tr>
            `).join('')}
          </tbody>
        </table></div>
        <div class="mobile-card-list bordered">
          ${DATA.delegations.map(del => `
            <div class="mobile-info-card">
              <div class="mobile-doc-card-top">
                <strong style="font-size:13px;">${escapeHtml(del.reason)}</strong>
                <span class="badge ${del.active ? 'badge-active' : 'badge-draft'}">${del.active ? 'Aktif' : 'Terjadwal'}</span>
              </div>
              <div style="font-size:12px;color:var(--ds-text-secondary);margin-top:6px;">
                <div>Dari: <strong>${escapeHtml(del.from)}</strong></div>
                <div>Ke: <strong>${escapeHtml(del.to)}</strong></div>
              </div>
              <div class="text-muted" style="font-size:11px;margin-top:6px;">${escapeHtml(del.period)}</div>
            </div>
          `).join('')}
        </div>
      `;
    }

    if (state.adminTab === 'Pengaturan Sistem') {
      const s = state.systemSettings;
      return `
        <h3 style="margin:0 0 14px;">Kebijakan Keamanan &amp; Jaringan</h3>
        <div style="max-width:600px;">
          <label class="progress-card-item setting-toggle-row">
            <div><strong>Batasi Akses Jaringan Internal</strong><div class="text-secondary" style="font-size:12px;">Tolak akses dari IP eksternal tanpa VPN korporat</div></div>
            <input type="checkbox" data-setting="enforceInternalNetwork" ${s.enforceInternalNetwork ? 'checked' : ''} />
          </label>
          <label class="progress-card-item setting-toggle-row">
            <div><strong>Watermark Otomatis Controlled Copy</strong><div class="text-secondary" style="font-size:12px;">Sisipkan identitas user dan tanggal pada setiap pratinjau</div></div>
            <input type="checkbox" data-setting="watermarkControlledCopy" ${s.watermarkControlledCopy ? 'checked' : ''} />
          </label>
          <label class="progress-card-item setting-toggle-row">
            <div><strong>Blokir Unduhan Strictly Confidential</strong><div class="text-secondary" style="font-size:12px;">Hanya izinkan mode baca di layar browser</div></div>
            <input type="checkbox" data-setting="blockStrictlyDownload" ${s.blockStrictlyDownload ? 'checked' : ''} />
          </label>
        </div>
      `;
    }

    // Default: Pengguna & Role
    return `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;flex-wrap:wrap;gap:12px;">
        <div>
          <h3 style="margin:0;font-size:16px;">Pengguna &amp; Role</h3>
          <p class="text-secondary" style="margin:2px 0 0;font-size:13px;">Atur peran sistem, fungsi dokumen (Author, Reviewer, Approver, Viewer), tingkat klasifikasi, dan status aktif.</p>
        </div>
        <button class="btn btn-primary" data-action="open-add-user-modal">${ICONS.plus} Tambah Pengguna</button>
      </div>
      <div class="table-wrap desktop-only-table">
        <table class="data-table">
          <thead><tr><th>Nama &amp; ID</th><th>Role Sistem</th><th>Fungsi Karyawan</th><th>Departemen</th><th>Clearance Level</th><th>Status</th></tr></thead>
          <tbody>
            ${state.adminUsers.map(u => `
              <tr>
                <td><strong>${escapeHtml(u.name)}</strong><div class="font-mono text-muted" style="font-size:12px">${escapeHtml(u.empId)}</div></td>
                <td><span class="badge ${u.role === 'Administrator' ? 'badge-submitted' : (u.role === 'Document Controller' ? 'badge-primary-soft' : (u.role === 'Auditor' ? 'badge-purple' : 'badge-draft'))}">${escapeHtml(u.role)}</span></td>
                <td>${escapeHtml(u.functions)}</td>
                <td>${escapeHtml(u.dept)}</td>
                <td>${getClassBadge(u.clearance)}</td>
                <td><span class="badge ${u.status === 'Aktif' ? 'badge-active' : 'badge-draft'}">${escapeHtml(u.status)}</span></td>
              </tr>
            `).join('')}
          </tbody>
        </table></div>
      <div class="mobile-card-list bordered">
        ${state.adminUsers.map(u => `
          <div class="mobile-info-card">
            <div class="mobile-doc-card-top">
              <div>
                <strong style="font-size:14px;">${escapeHtml(u.name)}</strong>
                <div class="font-mono text-muted" style="font-size:11px;">${escapeHtml(u.empId)} · ${escapeHtml(u.dept)}</div>
              </div>
              <span class="badge ${u.status === 'Aktif' ? 'badge-active' : 'badge-draft'}">${escapeHtml(u.status)}</span>
            </div>
            <div class="mobile-doc-card-badges" style="margin-top:8px;">
              <span class="badge ${u.role === 'Administrator' ? 'badge-submitted' : (u.role === 'Document Controller' ? 'badge-primary-soft' : (u.role === 'Auditor' ? 'badge-purple' : 'badge-draft'))}">${escapeHtml(u.role)}</span>
              ${getClassBadge(u.clearance)}
            </div>
            <div class="text-secondary" style="font-size:12px;margin-top:6px;">Fungsi: ${escapeHtml(u.functions)}</div>
          </div>
        `).join('')}
      </div>
    `;
  }

  /* ==================== VIEW: LOGIN & ERROR STATES ==================== */
  function renderLoginView() {
    return `
      <div class="auth-screen">
        <div class="auth-center">
          <div class="auth-card">
            <div class="auth-logo-box">
              <img src="assets/img/bdx-logo.png" alt="BDx Data Centers Logo" />
            </div>
            <div class="font-mono" style="color:var(--ds-primary);font-size:12px;font-weight:600;letter-spacing:0.6px;margin-bottom:4px;">DC-DOCCONTROL</div>
            <h1 style="margin:0 0 6px;font-size:24px;">Sistem Kontrol Dokumen</h1>
            <p class="text-secondary" style="margin:0 0 22px;">Portal internal pengelolaan SOP, MOP, runbook, dan kebijakan operasional pusat data.</p>

            <button class="btn btn-primary" style="width:100%;height:44px;margin-bottom:14px;" data-action="sso-login">
              ${ICONS.shieldCheck} Login dengan Akun Perusahaan (SSO)
            </button>

            <div class="progress-card-item" style="display:flex;align-items:center;gap:8px;text-align:left;background:var(--ds-canvas);margin-bottom:0;">
              ${ICONS.lock}
              <span class="text-secondary" style="font-size:12px;">Akses hanya melalui jaringan internal perusahaan</span>
            </div>
          </div>
        </div>
        ${renderFooter()}
      </div>
    `;
  }

  function renderErrorView() {
    const info = {
      '403': { title: '403 — Akses Ditolak', desc: 'Anda tidak memiliki izin atau clearance level yang memadai untuk membuka dokumen atau halaman ini.' },
      '404': { title: '404 — Dokumen Tidak Ditemukan', desc: 'Nomor dokumen atau tautan yang Anda akses tidak tersedia atau telah dipindahkan.' },
      '500': { title: '500 — Gangguan Server Internal', desc: 'Terjadi kesalahan sementara pada layanan repositori dokumen. Silakan coba beberapa saat lagi.' }
    }[state.errorCode] || { title: 'Kesalahan Sistem', desc: 'Terjadi kendala pada sistem.' };

    return `
      <div class="auth-screen">
        <div class="auth-center">
          <div class="auth-card">
            <div class="auth-logo-box"><img src="assets/img/bdx-logo.png" alt="BDx Data Centers Logo" /></div>
            <div style="color:var(--ds-danger);margin-bottom:8px;">${ICONS.alertTriangle}</div>
            <h1 style="margin:0 0 8px;font-size:22px;">${escapeHtml(info.title)}</h1>
            <p class="text-secondary" style="margin:0 0 22px;">${escapeHtml(info.desc)}</p>
            <button class="btn btn-primary" data-nav="tasks">${ICONS.arrowLeft} Kembali ke Tugas Saya</button>
          </div>
        </div>
        ${renderFooter()}
      </div>
    `;
  }

  /* ==================== MODALS ==================== */
  function openModal(html) {
    document.getElementById('modal-root').innerHTML = `<div class="modal-backdrop" id="modal-backdrop">${html}</div>`;
  }

  function closeModal() {
    document.getElementById('modal-root').innerHTML = '';
  }

  function openDeleteFileModal() {
    openModal(`
      <div class="modal-card">
        <div style="display:flex;align-items:flex-start;gap:12px;">
          <div class="kpi-icon-box" style="background:var(--ds-danger-bg);color:var(--ds-danger)">${ICONS.trash}</div>
          <div>
            <h3 style="margin:0 0 4px;">Hapus Berkas yang Diunggah?</h3>
            <p class="text-secondary" style="margin:0;font-size:13px;">Berkas <strong class="font-mono">${escapeHtml(state.wizard.fileName)}</strong> akan dihapus dari draf unggahan saat ini.</p>
          </div>
        </div>
        <div class="modal-actions">
          <button class="btn btn-secondary" data-action="close-modal">Batal</button>
          <button class="btn btn-danger" data-action="confirm-delete-file">${ICONS.trash} Hapus Berkas</button>
        </div>
      </div>
    `);
  }

  function openReviewConfirmModal(docId, decision) {
    const labelMap = {
      'Active': { title: 'Konfirmasi Persetujuan Dokumen', btn: 'Ya, Setujui & Publikasikan', cls: 'btn-primary' },
      'Revision Required': { title: 'Kirim Permintaan Revisi?', btn: 'Ya, Minta Revisi', cls: 'btn-outline-warning' },
      'Rejected': { title: 'Konfirmasi Penolakan Dokumen', btn: 'Ya, Tolak Dokumen', cls: 'btn-danger' }
    }[decision];

    openModal(`
      <div class="modal-card">
        <h3 style="margin:0 0 6px;">${escapeHtml(labelMap.title)}</h3>
        <p class="text-secondary" style="margin:0 0 12px;font-size:13px;">Dokumen <strong class="font-mono">${escapeHtml(docId)}</strong> akan diperbarui statusnya menjadi <strong>${escapeHtml(decision)}</strong>.</p>
        ${state.reviewComment.trim() ? `<div class="progress-card-item" style="background:var(--ds-canvas);font-size:12px;"><strong>Catatan:</strong> ${escapeHtml(state.reviewComment)}</div>` : ''}
        <div class="modal-actions">
          <button class="btn btn-secondary" data-action="close-modal">Batal</button>
          <button class="btn ${labelMap.cls}" data-action="confirm-review-decision" data-doc-id="${escapeHtml(docId)}" data-decision="${escapeHtml(decision)}">${escapeHtml(labelMap.btn)}</button>
        </div>
      </div>
    `);
  }

  function openAddUserModal() {
    openModal(`
      <div class="modal-card">
        <h3 style="margin:0 0 14px;">Tambah Pengguna Baru</h3>
        <div class="form-group">
          <label class="form-label">Nama Lengkap</label>
          <input class="text-input" id="new-user-name" placeholder="Contoh: Hendra Wijaya" />
        </div>
        <div class="form-grid-2">
          <div class="form-group">
            <label class="form-label">ID Karyawan</label>
            <input class="text-input font-mono" id="new-user-id" value="EMP-${Math.floor(21000 + Math.random() * 8000)}" />
          </div>
          <div class="form-group">
            <label class="form-label">Departemen</label>
            <select class="select-input" id="new-user-dept">
              <option>IT</option><option>Network</option><option>Security</option><option>Facility</option><option>HR</option>
            </select>
          </div>
        </div>
        <div class="form-grid-2">
          <div class="form-group">
            <label class="form-label">Role Sistem</label>
            <select class="select-input" id="new-user-role">
              <option>Employee</option><option>Document Controller</option><option>Auditor</option><option>Administrator</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Clearance Level</label>
            <select class="select-input" id="new-user-clearance">
              <option>Internal</option><option>Confidential</option><option>Highly Confidential</option><option>Strictly Confidential</option>
            </select>
          </div>
        </div>
        <div class="modal-actions">
          <button class="btn btn-secondary" data-action="close-modal">Batal</button>
          <button class="btn btn-primary" data-action="save-new-user">Simpan Pengguna</button>
        </div>
      </div>
    `);
  }

  /* ==================== MAIN RENDER ==================== */
  function render() {
    const app = document.getElementById('app');

    if (state.view === 'login') {
      app.innerHTML = renderLoginView();
      return;
    }
    if (state.view === 'error') {
      app.innerHTML = renderErrorView();
      return;
    }

    let content = '';
    switch (state.view) {
      case 'tasks': content = renderTasksView(); break;
      case 'documents': content = renderDocumentsView(); break;
      case 'detail': content = renderDetailView(); break;
      case 'compare': content = renderCompareView(); break;
      case 'upload': content = renderUploadView(); break;
      case 'approval': content = renderApprovalView(); break;
      case 'notifications': content = renderNotificationsView(); break;
      case 'reports': content = renderReportsView(); break;
      case 'audit': content = renderAuditView(); break;
      case 'admin': content = renderAdminView(); break;
      default: content = renderTasksView();
    }

    app.innerHTML = `
      <div class="app-shell">
        ${renderSidebar()}
        <div class="mobile-drawer-backdrop ${state.mobileMenuOpen ? 'open' : ''}" data-action="close-mobile-menu"></div>
        <div class="main-column">
          ${renderTopbar()}
          <main class="page-content">
            ${content}
          </main>
          ${renderFooter()}
        </div>
        ${renderMobileBottomNav()}
      </div>
    `;
  }

  /* ==================== EVENT DELEGATION ==================== */
  document.addEventListener('click', (e) => {
    if (e.target.id === 'modal-backdrop') {
      closeModal();
      return;
    }

    if (e.target.dataset && e.target.dataset.action === 'close-mobile-menu' && !e.target.closest('button')) {
      state.mobileMenuOpen = false;
      render();
      return;
    }

    const target = e.target.closest('button, [data-notif-id]');
    if (!target) {
      if ((state.bellOpen || state.userMenuOpen) && !e.target.closest('.popover-menu')) {
        state.bellOpen = false;
        state.userMenuOpen = false;
        render();
      }
      return;
    }

    if (target.dataset.nav) {
      navigate(target.dataset.nav);
      return;
    }

    if (target.dataset.openDoc) {
      navigate('detail', { docId: target.dataset.openDoc, detailSubTab: 'Ringkasan' });
      return;
    }

    if (target.dataset.openApproval) {
      state.reviewComment = '';
      state.reviewError = '';
      navigate('approval', { approvalDocId: target.dataset.openApproval });
      return;
    }

    if (target.dataset.expiryPill) {
      state.expiryFilter = target.dataset.expiryPill;
      render();
      return;
    }

    if (target.dataset.docTab) {
      state.docTab = target.dataset.docTab;
      render();
      return;
    }

    if (target.dataset.detailTab) {
      state.detailSubTab = target.dataset.detailTab;
      render();
      return;
    }

    if (target.dataset.adminTab) {
      state.adminTab = target.dataset.adminTab;
      render();
      return;
    }

    if (target.dataset.wizClass) {
      state.wizard.classification = target.dataset.wizClass;
      render();
      return;
    }

    if (target.dataset.wizardJump) {
      const stepNum = Number(target.dataset.wizardJump);
      if (stepNum <= state.wizardStep) {
        state.wizardStep = stepNum;
        render();
      }
      return;
    }

    if (target.dataset.notifId) {
      const n = state.notifications.find(item => item.id === target.dataset.notifId);
      if (n) {
        n.unread = false;
        if (n.targetView === 'approval') {
          navigate('approval', { approvalDocId: n.docId });
        } else {
          navigate('detail', { docId: n.docId });
        }
      }
      return;
    }

    const action = target.dataset.action;
    if (!action) return;

    switch (action) {
      case 'go-home':
        navigate('tasks');
        break;
      case 'toggle-sidebar':
        state.sidebarCollapsed = !state.sidebarCollapsed;
        render();
        break;
      case 'toggle-mobile-menu':
        state.mobileMenuOpen = !state.mobileMenuOpen;
        state.bellOpen = false;
        state.userMenuOpen = false;
        render();
        break;
      case 'close-mobile-menu':
        state.mobileMenuOpen = false;
        render();
        break;
      case 'toggle-mobile-search':
        state.mobileSearchOpen = !state.mobileSearchOpen;
        state.bellOpen = false;
        state.userMenuOpen = false;
        render();
        if (state.mobileSearchOpen) {
          setTimeout(() => {
            const el = document.getElementById('mobile-search-input');
            if (el) el.focus();
          }, 20);
        }
        break;
      case 'close-mobile-search':
        state.mobileSearchOpen = false;
        render();
        break;
      case 'clear-search':
        state.searchQuery = '';
        render();
        break;
      case 'toggle-bell':
        state.bellOpen = !state.bellOpen;
        state.userMenuOpen = false;
        render();
        break;
      case 'toggle-user-menu':
        state.userMenuOpen = !state.userMenuOpen;
        state.bellOpen = false;
        render();
        break;
      case 'mark-all-read':
        state.notifications.forEach(n => { n.unread = false; });
        showToast('Semua notifikasi ditandai sudah dibaca.', 'success');
        render();
        break;
      case 'jump-docs-filter':
        state.docTab = 'Semua Dokumen';
        state.filterStatus = target.dataset.status || 'Semua Status';
        navigate('documents');
        break;
      case 'reset-doc-filters':
        state.docTab = 'Semua Dokumen';
        state.filterType = 'Semua Jenis';
        state.filterStatus = 'Semua Status';
        state.filterClass = 'Semua Klasifikasi';
        state.searchQuery = '';
        render();
        break;
      case 'export-docs': {
        const rows = [['No Dokumen', 'Judul', 'Jenis', 'Versi', 'Klasifikasi', 'Status', 'Pemilik', 'Pembaruan']];
        getFilteredDocuments().forEach(d => rows.push([d.id, d.title, d.type, d.version, d.classification, d.status, d.owner, d.updated]));
        downloadCsv('bdx-daftar-dokumen.csv', rows);
        addAuditLog('Ekspor Daftar Dokumen (CSV)', 'Semua', 'Berhasil');
        showToast('Daftar dokumen berhasil diekspor ke CSV.', 'success');
        break;
      }
      case 'export-audit': {
        const rows = [['Waktu', 'Pengguna', 'ID', 'Aktivitas', 'Dokumen', 'IP', 'Hasil']];
        state.auditLogs.forEach(l => rows.push([l.time, l.user, l.empId, l.activity, l.docId, l.ip, l.result]));
        downloadCsv('bdx-audit-log.csv', rows);
        showToast('Audit log berhasil diekspor ke CSV.', 'success');
        break;
      }
      case 'zoom-in':
        state.previewZoom = Math.min(125, state.previewZoom + 10);
        render();
        break;
      case 'zoom-out':
        state.previewZoom = Math.max(70, state.previewZoom - 10);
        render();
        break;
      case 'compare-from-detail':
        navigate('compare', { docId: target.dataset.docId });
        break;
      case 'download-doc': {
        const doc = getDocById(target.dataset.docId);
        addAuditLog('Unduh Dokumen', `${doc.id} (${doc.version})`, 'Berhasil');
        showToast(`Mengunduh ${doc.fileName || doc.id + '.pdf'}...`, 'success');
        break;
      }
      case 'print-doc': {
        const doc = getDocById(target.dataset.docId);
        addAuditLog('Cetak Controlled Copy', `${doc.id} (${doc.version})`, 'Berhasil');
        showToast(`Menyiapkan pratinjau cetak untuk ${doc.id}...`);
        break;
      }
      case 'submit-for-review': {
        const doc = getDocById(target.dataset.docId);
        doc.status = 'Under Review';
        addAuditLog('Kirim Dokumen untuk Review', `${doc.id} (${doc.version})`, 'Berhasil');
        showToast(`${doc.id} dikirim ke antrean Persetujuan.`, 'success');
        render();
        break;
      }
      case 'propose-new-version': {
        const doc = getDocById(target.dataset.docId);
        state.wizardStep = 2;
        state.wizard = {
          ...state.wizard,
          type: doc.type,
          dept: doc.dept,
          classification: doc.classification,
          title: `${doc.title} (Revisi)`,
          owner: doc.owner,
          tags: (doc.tags || []).join(', '),
          changeSummary: ''
        };
        navigate('upload');
        showToast(`Menyiapkan revisi baru berdasarkan ${doc.id}.`);
        break;
      }
      case 'post-detail-comment': {
        const doc = getDocById(target.dataset.docId);
        const text = state.newCommentText.trim();
        if (!text) {
          showToast('Tulis isi komentar terlebih dahulu.', 'warning');
          return;
        }
        doc.comments = doc.comments || [];
        doc.comments.push({
          author: getRoleMeta().user,
          role: state.role,
          time: 'Baru saja',
          text
        });
        state.newCommentText = '';
        addAuditLog('Tambah Komentar Dokumen', doc.id, 'Berhasil');
        showToast('Komentar berhasil ditambahkan.', 'success');
        render();
        break;
      }
      case 'wizard-prev':
        state.wizardStep = Math.max(1, state.wizardStep - 1);
        state.wizardErrors = {};
        render();
        break;
      case 'wizard-next':
        if (state.wizardStep === 2) {
          const errs = {};
          if (!state.wizard.title.trim()) errs.title = 'Judul dokumen wajib diisi.';
          if (!(state.wizard.owner || getRoleMeta().user).trim()) errs.owner = 'Pemilik dokumen wajib diisi.';
          if (!state.wizard.changeSummary.trim()) errs.changeSummary = 'Ringkasan perubahan wajib diisi.';
          if (Object.keys(errs).length > 0) {
            state.wizardErrors = errs;
            render();
            return;
          }
          state.wizardErrors = {};
        }
        if (state.wizardStep === 3 && !state.wizard.fileName) {
          state.wizardErrors = { file: 'Unggah atau pilih contoh berkas PDF terlebih dahulu.' };
          render();
          return;
        }
        state.wizardErrors = {};
        state.wizardStep = Math.min(4, state.wizardStep + 1);
        render();
        break;
      case 'wiz-simulate-file': {
        const genId = generatePreviewDocId();
        state.wizard.fileName = `${genId}_v1.0.pdf`;
        state.wizard.fileSize = '1.84 MB';
        state.wizardErrors = {};
        state.wizardUploading = true;
        state.wizardUploadProgress = 25;
        render();
        setTimeout(() => { state.wizardUploadProgress = 70; render(); }, 180);
        setTimeout(() => { state.wizardUploadProgress = 100; state.wizardUploading = false; render(); }, 380);
        break;
      }
      case 'wiz-confirm-delete-file':
        openDeleteFileModal();
        break;
      case 'confirm-delete-file':
        state.wizard.fileName = '';
        state.wizard.fileSize = '';
        state.wizardUploadProgress = 0;
        closeModal();
        render();
        showToast('Berkas dihapus dari unggahan.');
        break;
      case 'wizard-save-draft':
      case 'wizard-submit': {
        const isDraft = action === 'wizard-save-draft';
        const newId = generatePreviewDocId();
        const roleMeta = getRoleMeta();
        const newDoc = {
          id: newId,
          title: state.wizard.title.trim() || `Dokumen ${state.wizard.type} Baru (${state.wizard.dept})`,
          type: state.wizard.type,
          dept: state.wizard.dept,
          version: 'v1.0',
          classification: state.wizard.classification,
          status: isDraft ? 'Draft' : 'Under Review',
          controlledCopy: false,
          owner: (state.wizard.owner || roleMeta.user).trim(),
          updated: '31 Des 2026',
          effectiveDate: isDraft ? 'Draft' : 'Menunggu Persetujuan',
          nextReview: '31 Des 2027',
          tags: state.wizard.tags.split(',').map(s => s.trim()).filter(Boolean),
          changeSummary: state.wizard.changeSummary.trim() || 'Rilis awal dokumen operasional.',
          pages: 4,
          fileName: state.wizard.fileName || `${newId}_v1.0.pdf`,
          content: {
            subtitle: state.wizard.title.trim() || `Dokumen ${state.wizard.type} Baru`,
            tujuan: state.wizard.changeSummary.trim() || 'Menetapkan standar prosedur operasional fasilitas BDx Data Centers.',
            lingkup: `Berlaku untuk departemen ${state.wizard.dept} dan pemangku kepentingan terkait.`,
            steps: [
              'Verifikasi prasyarat keselamatan dan akses jaringan internal.',
              'Jalankan prosedur sesuai checklist operasional yang disetujui.'
            ]
          }
        };
        state.documents.unshift(newDoc);
        addAuditLog(isDraft ? 'Simpan Draf Dokumen Baru' : 'Kirim Dokumen untuk Persetujuan', `${newId} (v1.0)`, 'Berhasil');
        state.wizardStep = 1;
        state.wizard.title = '';
        state.wizard.changeSummary = '';
        state.wizard.fileName = '';
        showToast(isDraft ? `Draf ${newId} berhasil disimpan.` : `${newId} dikirim ke antrean Persetujuan.`, 'success');
        navigate('detail', { docId: newId });
        break;
      }
      case 'review-decision': {
        const decision = target.dataset.decision;
        const docId = target.dataset.docId;
        if ((decision === 'Revision Required' || decision === 'Rejected') && !state.reviewComment.trim()) {
          state.reviewError = 'Komentar peninjauan wajib diisi untuk Minta Revisi atau Tolak.';
          render();
          return;
        }
        state.reviewError = '';
        openReviewConfirmModal(docId, decision);
        break;
      }
      case 'confirm-review-decision': {
        const docId = target.dataset.docId;
        const decision = target.dataset.decision;
        const doc = getDocById(docId);
        doc.status = decision;
        if (decision === 'Active') {
          doc.controlledCopy = true;
          doc.effectiveDate = '31 Des 2026';
        }
        if (state.reviewComment.trim()) {
          doc.comments = doc.comments || [];
          doc.comments.push({
            author: getRoleMeta().user,
            role: state.role,
            time: 'Baru saja',
            text: state.reviewComment.trim()
          });
          if (decision === 'Revision Required') doc.reviewerNote = state.reviewComment.trim();
        }
        addAuditLog(`Keputusan Review: ${decision}`, `${doc.id} (${doc.version})`, 'Berhasil');
        state.reviewComment = '';
        closeModal();
        showToast(`Status ${doc.id} diperbarui menjadi ${decision}.`, decision === 'Active' ? 'success' : 'warning');
        const nextPending = getPendingApprovalDocs()[0];
        if (nextPending) {
          state.approvalDocId = nextPending.id;
          render();
        } else {
          navigate('tasks');
        }
        break;
      }
      case 'open-add-user-modal':
        openAddUserModal();
        break;
      case 'save-new-user': {
        const name = document.getElementById('new-user-name').value.trim();
        const empId = document.getElementById('new-user-id').value.trim();
        const dept = document.getElementById('new-user-dept').value;
        const role = document.getElementById('new-user-role').value;
        const clearance = document.getElementById('new-user-clearance').value;
        if (!name) {
          showToast('Nama pengguna wajib diisi.', 'warning');
          return;
        }
        state.adminUsers.unshift({
          name,
          empId,
          role,
          functions: role === 'Auditor' ? 'Viewer' : 'Author, Viewer',
          dept,
          clearance,
          status: 'Aktif'
        });
        addAuditLog('Tambah Pengguna Baru', `${name} (${empId})`, 'Berhasil');
        closeModal();
        showToast(`Pengguna ${name} berhasil ditambahkan.`, 'success');
        render();
        break;
      }
      case 'sso-login':
        addAuditLog('Login SSO Perusahaan', '—', 'Berhasil');
        showToast('Berhasil masuk ke portal BDx DC-DocControl.', 'success');
        navigate('tasks');
        break;
      case 'show-error':
        navigate('error', { errorCode: target.dataset.code || '403' });
        break;
      case 'close-modal':
        closeModal();
        break;
    }
  });

  document.addEventListener('input', (e) => {
    const id = e.target.id;
    if (id === 'global-search-input' || id === 'mobile-search-input') {
      state.searchQuery = e.target.value;
      if (state.view !== 'documents') {
        state.view = 'documents';
      }
      render();
      const input = document.getElementById(id);
      if (input) {
        input.focus();
        if (typeof input.setSelectionRange === 'function') {
          try { input.setSelectionRange(input.value.length, input.value.length); } catch (_) {}
        }
      }
    } else if (id === 'detail-comment-input') {
      state.newCommentText = e.target.value;
    } else if (id === 'review-comment-input') {
      state.reviewComment = e.target.value;
      if (state.reviewError && state.reviewComment.trim()) {
        state.reviewError = '';
        render();
        const el = document.getElementById('review-comment-input');
        if (el) {
          el.focus();
          el.setSelectionRange(el.value.length, el.value.length);
        }
      }
    } else if (id === 'wiz-title') {
      state.wizard.title = e.target.value;
    } else if (id === 'wiz-owner') {
      state.wizard.owner = e.target.value;
    } else if (id === 'wiz-tags') {
      state.wizard.tags = e.target.value;
    } else if (id === 'wiz-summary') {
      state.wizard.changeSummary = e.target.value;
    } else if (id === 'audit-doc-filter') {
      state.auditDocFilter = e.target.value;
      render();
      const el = document.getElementById('audit-doc-filter');
      if (el) {
        el.focus();
        el.setSelectionRange(el.value.length, el.value.length);
      }
    }
  });

  document.addEventListener('change', (e) => {
    const id = e.target.id;
    if (id === 'role-select' || id === 'mobile-role-select') {
      state.role = e.target.value;
      addAuditLog(`Ganti Pratinjau Peran ke ${state.role}`, '—', 'Berhasil');
      const allowed = getVisibleNavItems().map(i => i.id);
      if (!allowed.includes(state.view) && !['detail', 'compare'].includes(state.view)) {
        state.view = 'tasks';
      }
      if (id === 'mobile-role-select') state.mobileMenuOpen = false;
      showToast(`Pratinjau peran aktif: ${state.role}`);
      render();
    } else if (id === 'filter-type') {
      state.filterType = e.target.value;
      render();
    } else if (id === 'filter-status') {
      state.filterStatus = e.target.value;
      render();
    } else if (id === 'filter-class') {
      state.filterClass = e.target.value;
      render();
    } else if (id === 'compare-left') {
      state.compareLeftVer = e.target.value;
      render();
    } else if (id === 'compare-right') {
      state.compareRightVer = e.target.value;
      render();
    } else if (id === 'wiz-type') {
      state.wizard.type = e.target.value;
      render();
    } else if (id === 'wiz-dept') {
      state.wizard.dept = e.target.value;
      render();
    } else if (id === 'wiz-effective') {
      state.wizard.effectiveDate = e.target.value;
    } else if (id === 'wiz-file-input') {
      const file = e.target.files && e.target.files[0];
      if (file) {
        state.wizard.fileName = file.name;
        state.wizard.fileSize = `${(file.size / (1024 * 1024)).toFixed(2)} MB`;
        state.wizardErrors = {};
        state.wizardUploading = true;
        state.wizardUploadProgress = 30;
        render();
        setTimeout(() => { state.wizardUploadProgress = 100; state.wizardUploading = false; render(); }, 300);
      }
    } else if (id === 'approval-queue-select') {
      state.approvalDocId = e.target.value;
      state.reviewComment = '';
      state.reviewError = '';
      render();
    } else if (id === 'audit-user-filter') {
      state.auditUserFilter = e.target.value;
      render();
    } else if (id === 'audit-activity-filter') {
      state.auditActivityFilter = e.target.value;
      render();
    } else if (e.target.dataset.setting) {
      state.systemSettings[e.target.dataset.setting] = e.target.checked;
      showToast('Pengaturan sistem diperbarui.', 'success');
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const modalRoot = document.getElementById('modal-root');
    if (modalRoot && modalRoot.innerHTML.trim()) {
      closeModal();
      return;
    }
    if (state.mobileMenuOpen || state.bellOpen || state.userMenuOpen || state.mobileSearchOpen) {
      state.mobileMenuOpen = false;
      state.bellOpen = false;
      state.userMenuOpen = false;
      state.mobileSearchOpen = false;
      render();
    }
  });

  // Initial render
  render();
})();

