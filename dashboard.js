// ===============================
// AgriFlow - Dashboard Module
// ===============================

// Current active section
let currentSection = 'dashboard';

// ===============================
// Section Navigation
// ===============================
function showSection(sectionName) {
    // Update navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    const navItems = document.querySelectorAll('.nav-link');
    if (sectionName === 'dashboard') navItems[0].classList.add('active');
    if (sectionName === 'inventory') navItems[1].classList.add('active');
    if (sectionName === 'production') navItems[2].classList.add('active');
    if (sectionName === 'shipments') navItems[3].classList.add('active');

    // Hide all sections
    document.getElementById('dashboard').classList.add('hidden');
    document.getElementById('inventory').classList.add('hidden');
    document.getElementById('production').classList.add('hidden');
    document.getElementById('shipments').classList.add('hidden');

    // Show selected section
    document.getElementById(sectionName).classList.remove('hidden');

    // Render section content
    if (sectionName === 'dashboard') renderDashboard();
    if (sectionName === 'inventory') renderInventory();
    if (sectionName === 'production') renderProduction();
    if (sectionName === 'shipments') renderShipments();

    currentSection = sectionName;
}

// ===============================
// Render Dashboard
// ===============================
function renderDashboard() {
    const section = document.getElementById("dashboard");

    // ---- KPI Calculations ----
    const totalItems = inventory.length;

    const totalStock = inventory.reduce((sum, item) => {
        return sum + item.quantity;
    }, 0);

    const lowStockItems = inventory.filter(item => 
        item.quantity <= item.minLevel
    ).length;

    const activeShipments = shipments.filter(s => 
        s.status !== "Delivered"
    ).length;

    const totalProductions = productions.length;

    const recentShipments = shipments.slice(-5).reverse();
    const recentProductions = productions.slice(-5).reverse();

    // ---- Render HTML ----
    section.innerHTML = `
        <div class="page-header">
            <h2>Dashboard Overview</h2>
            <p>Welcome back! Here's what's happening with your business.</p>
        </div>

        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-header">
                    <span class="stat-label">Total Inventory</span>
                    <div class="stat-icon purple">📦</div>
                </div>
                <div class="stat-value">${totalItems}</div>
            </div>

            <div class="stat-card">
                <div class="stat-header">
                    <span class="stat-label">Total Stock</span>
                    <div class="stat-icon green">📊</div>
                </div>
                <div class="stat-value">${totalStock.toLocaleString()}</div>
            </div>

            <div class="stat-card ${lowStockItems > 0 ? 'alert' : ''}">
                <div class="stat-header">
                    <span class="stat-label">Low Stock</span>
                    <div class="stat-icon amber">⚠️</div>
                </div>
                <div class="stat-value">${lowStockItems}</div>
            </div>

            <div class="stat-card">
                <div class="stat-header">
                    <span class="stat-label">Active Shipments</span>
                    <div class="stat-icon blue">🚚</div>
                </div>
                <div class="stat-value">${activeShipments}</div>
            </div>

            <div class="stat-card">
                <div class="stat-header">
                    <span class="stat-label">Total Productions</span>
                    <div class="stat-icon purple">⚙️</div>
                </div>
                <div class="stat-value">${totalProductions}</div>
            </div>
        </div>

        <div class="content-grid">
            <div class="content-card">
                <div class="card-header">
                    <h3>Recent Shipments</h3>
                </div>
                <div class="card-body">
                    ${recentShipments.length === 0 
                        ? `<div class="empty-state"><div class="empty-icon">🚚</div><p class="empty-text">No shipments yet</p></div>` 
                        : `
                        <ul class="activity-list">
                            ${recentShipments.map(s => `
                                <li class="activity-item">
                                    <div class="activity-details">
                                        <span class="activity-title">${s.productName} → ${s.destination}</span>
                                        <span class="activity-time">${s.date}</span>
                                    </div>
                                    ${renderStatusBadge(s.status)}
                                </li>
                            `).join("")}
                        </ul>
                    `}
                </div>
            </div>

            <div class="content-card">
                <div class="card-header">
                    <h3>Recent Production</h3>
                </div>
                <div class="card-body">
                    ${recentProductions.length === 0 
                        ? `<div class="empty-state"><div class="empty-icon">⚙️</div><p class="empty-text">No production entries yet</p></div>` 
                        : `
                        <ul class="activity-list">
                            ${recentProductions.map(p => `
                                <li class="activity-item">
                                    <div class="activity-details">
                                        <span class="activity-title">${p.materialName}</span>
                                        <span class="activity-time">${p.date}</span>
                                    </div>
                                    <span style="color: var(--color-slate-600); font-weight: 600;">
                                        -${p.quantityUsed.toLocaleString()} ${p.unit || 'units'}
                                    </span>
                                </li>
                            `).join("")}
                        </ul>
                    `}
                </div>
            </div>
        </div>
    `;
}

// Status badge renderer for dashboard
function renderStatusBadge(status) {
    const statusClass = status.toLowerCase().replace(' ', '-');
    return `<span class="status-badge ${statusClass}">${status}</span>`;
}

// Initialize dashboard on load
document.addEventListener('DOMContentLoaded', function() {
    renderDashboard();
});

