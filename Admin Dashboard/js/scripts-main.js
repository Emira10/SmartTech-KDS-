// Main Scripts - Initialize Sidebar
// This file initializes the sidebar on all pages
// Page-specific functionality is loaded via separate module files

document.addEventListener("DOMContentLoaded", function () {
    includeComponents(function () {
        sidebar = document.getElementById("sidebar");
        highlightActiveSidebar();
        // After sidebar is ready, re-apply translations for inserted nodes
        if (window.I18N && typeof window.I18N.apply === 'function') {
            window.I18N.apply();
        }
    });
});
