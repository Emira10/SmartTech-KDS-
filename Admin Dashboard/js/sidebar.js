// Sidebar Toggle & Component Include

var sidebarOpen = false;
var sidebar = null;
var sidebarCollapsed = false;

// Early initialization to apply collapsed state ASAP (before highlight logic)
(function initSidebarCollapsedEarly() {
    try {
        if (localStorage.getItem('sidebarCollapsed') === 'true') {
            sidebarCollapsed = true;
            // Sidebar may not yet be in DOM (loaded via include). Observe until present.
            const apply = () => {
                const sb = document.getElementById('sidebar');
                const grid = document.querySelector('.grid-container');
                if (sb && !sb.classList.contains('collapsed')) sb.classList.add('collapsed');
                if (grid && !grid.classList.contains('sidebar-collapsed')) grid.classList.add('sidebar-collapsed');
                // Remove pre-collapsed helper class to re-enable transitions after first frame.
                requestAnimationFrame(() => document.documentElement.classList.remove('pre-collapsed'));
            };
            if (document.getElementById('sidebar')) {
                apply();
            } else {
                const obs = new MutationObserver(() => {
                    if (document.getElementById('sidebar')) {
                        apply();
                        obs.disconnect();
                    }
                });
                obs.observe(document.body, { childList: true, subtree: true });
            }
        }
    } catch (_) { /* ignore */ }
})();

function getSidebar() {
    if (!sidebar) sidebar = document.getElementById("sidebar");
    return sidebar;
}

function toggleSidebarCollapse() {
    const sb = getSidebar();
    const gridContainer = document.querySelector('.grid-container');
    if (!sb) return;

    sidebarCollapsed = !sidebarCollapsed;

    // Save to localStorage
    localStorage.setItem('sidebarCollapsed', sidebarCollapsed);

    if (sidebarCollapsed) {
        sb.classList.add('collapsed');
        if (gridContainer) gridContainer.classList.add('sidebar-collapsed');
    } else {
        sb.classList.remove('collapsed');
        if (gridContainer) gridContainer.classList.remove('sidebar-collapsed');
    }
}

function includeComponents(callback) {
    const nodes = document.querySelectorAll('[data-include]');
    if (nodes.length === 0) { if (callback) callback(); return; }
    let pending = nodes.length;
    const fallback = () => (
        '<aside id="sidebar">\n' +
        '  <div class="sidebar-title">\n' +
        '    <div class="sidebar-brand"><span class="material-icons-outlined">shopping_cart</span> <span class="brand-text">STOR</span></div>\n' +
        '    <span class="material-icons-outlined" onclick="closeSidebar()">close</span>\n' +
        '  </div>\n' +
        '  <ul class="sidebar-list">\n' +
        '    <li class="sidebar-list-item">\n' +
        '      <div class="toggle-item" onclick="toggleSidebarCollapse()">\n' +
        '        <span class="material-icons-outlined toggle-icon">arrow_back</span>\n' +
        '      </div>\n' +
        '    </li>\n' +
        '    <li class="sidebar-list-item"><a href="index.html" style="display:flex;align-items:center;gap:8px;color:inherit;text-decoration:none;"><span class="material-icons-outlined">dashboard</span> <span class="link-text">Panel</span></a></li>\n' +
        '    <li class="sidebar-list-item"><a href="urunler.html" style="display:flex;align-items:center;gap:8px;color:inherit;text-decoration:none;"><span class="material-icons-outlined">inventory_2</span> <span class="link-text">Ürünler</span></a></li>\n' +
        '    <li class="sidebar-list-item"><a href="kategoriler.html" style="display:flex;align-items:center;gap:8px;color:inherit;text-decoration:none;"><span class="material-icons-outlined">category</span> <span class="link-text">Kategoriler</span></a></li>\n' +
        '    <li class="sidebar-list-item"><a href="musteriler.html" style="display:flex;align-items:center;gap:8px;color:inherit;text-decoration:none;"><span class="material-icons-outlined">groups</span> <span class="link-text">Müşteriler</span></a></li>\n' +
        '    <li class="sidebar-list-item"><a href="envanter.html" style="display:flex;align-items:center;gap:8px;color:inherit;text-decoration:none;"><span class="material-icons-outlined">fact_check</span> <span class="link-text">Envanter</span></a></li>\n' +
        '    <li class="sidebar-list-item"><a href="raporlar.html" style="display:flex;align-items:center;gap:8px;color:inherit;text-decoration:none;"><span class="material-icons-outlined">poll</span> <span class="link-text">Raporlar</span></a></li>\n' +
        '    <li class="sidebar-list-item"><a href="ayarlar.html" style="display:flex;align-items:center;gap:8px;color:inherit;text-decoration:none;"><span class="material-icons-outlined">settings</span> <span class="link-text">Ayarlar</span></a></li>\n' +
        '  </ul>\n' +
        '</aside>'
    );
    nodes.forEach(node => {
        const file = node.getAttribute('data-include');
        fetch(file).then(r => {
            if (!r.ok) throw new Error('not ok');
            return r.text();
        }).then(html => {
            node.outerHTML = html;
        }).catch(() => {
            node.outerHTML = fallback();
        }).finally(() => {
            pending--; if (pending === 0 && callback) callback();
        });
    });
}

function highlightActiveSidebar() {
    // Restore sidebar collapsed state from localStorage
    const savedCollapsed = localStorage.getItem('sidebarCollapsed');
    if (savedCollapsed === 'true') {
        sidebarCollapsed = true;
        const sb = getSidebar();
        const gridContainer = document.querySelector('.grid-container');
        if (sb) sb.classList.add('collapsed');
        if (gridContainer) gridContainer.classList.add('sidebar-collapsed');
    }

    const path = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    const items = document.querySelectorAll('#sidebar .sidebar-list-item');
    items.forEach(li => li.classList.remove('active'));
    document.querySelectorAll('#sidebar .sidebar-list a').forEach(a => {
        const href = (a.getAttribute('href') || '').toLowerCase();
        if (href === path) {
            const li = a.closest('.sidebar-list-item');
            if (li) li.classList.add('active');
        }
    });
    // Close sidebar on link click (mobile)
    document.querySelectorAll('#sidebar a').forEach(a => {
        a.addEventListener('click', (e) => {
            // Prevent opening collapsed sidebar when clicking links
            if (sidebarCollapsed) {
                e.stopPropagation();
            }
            try { closeSidebar(); } catch (_) { }
        });
    });
    // Make whole row clickable: clicking on LI navigates to its anchor
    document.querySelectorAll('#sidebar .sidebar-list-item').forEach(li => {
        // Skip the toggle item
        if (li.querySelector('.toggle-item')) return;

        li.addEventListener('click', (e) => {
            const a = li.querySelector('a');
            if (!a) return;
            // Avoid double navigation if the actual link was clicked
            if (e.target && (e.target === a || a.contains(e.target))) return;

            // Don't expand sidebar when collapsed - just navigate
            if (sidebarCollapsed) {
                const href = a.getAttribute('href');
                if (href) window.location.href = href;
                return;
            }

            const href = a.getAttribute('href');
            if (href) window.location.href = href;
        });
    });

    // Auto-close sidebar on small screens on page load
    if (window.innerWidth < 992) {
        closeSidebar();
    }

    // Close sidebar when clicking outside on small screens
    document.addEventListener('click', (e) => {
        const sb = getSidebar();
        const menuIcon = document.querySelector('.menu-icons');
        if (window.innerWidth < 992 && sidebarOpen && sb) {
            if (!sb.contains(e.target) && !menuIcon?.contains(e.target)) {
                closeSidebar();
            }
        }
    });

    // Close sidebar on window resize to larger screen
    window.addEventListener('resize', () => {
        if (window.innerWidth >= 992 && sidebarOpen) {
            closeSidebar();
        }
    });
}

function openSidebar() {
    const sb = getSidebar();
    if (sb && !sidebarOpen) {
        sb.classList.add("sidebar-responsive");
        sidebarOpen = true;
    }
}

function closeSidebar() {
    const sb = getSidebar();
    if (sb && sidebarOpen) {
        sb.classList.remove("sidebar-responsive");
        sidebarOpen = false;
    }
}
