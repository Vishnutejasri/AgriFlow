// ===============================
// AgriFlow - Production Module
// ===============================

// Load production history from localStorage
let productions = JSON.parse(localStorage.getItem("productions")) || [];

// Save productions to localStorage
function saveProductions() {
    localStorage.setItem("productions", JSON.stringify(productions));
}

// ===============================
// Render Production Section UI
// ===============================
function renderProduction() {
    const section = document.getElementById("production");

    section.innerHTML = `
        <div class="page-header">
            <h2>Production Management</h2>
            <p>Track and manage production processes</p>
        </div>

        <div class="form-panel">
            <div class="form-row">
                <div class="form-group" style="flex: 2;">
                    <select class="form-input form-select" id="rawMaterialSelect">
                        ${inventory.length === 0 
                            ? '<option>No inventory items</option>'
                            : inventory.map(item => `
                                <option value="${item.id}">
                                    ${item.name} (${item.quantity} ${item.unit} available)
                                </option>
                            `).join("")
                        }
                    </select>
                </div>
                <div class="form-group" style="max-width: 180px;">
                    <input type="number" class="form-input" id="productionQty" placeholder="Quantity Used" min="1">
                </div>
                <button class="btn btn-primary" onclick="processProduction()">Process Production</button>
            </div>
        </div>

        <div class="table-wrapper">
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Date & Time</th>
                        <th>Material</th>
                        <th>Quantity Used</th>
                        <th>Unit</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${productions.length === 0 
                        ? `<tr>
                            <td colspan="5">
                                <div class="empty-state">
                                    <div class="empty-icon">⚙️</div>
                                    <p class="empty-text">No production records yet</p>
                                </div>
                            </td>
                        </tr>`
                        : productions.map(p => `
                            <tr>
                                <td><strong>${p.date}</strong></td>
                                <td><strong>${p.materialName}</strong></td>
                                <td>${p.quantityUsed.toLocaleString()}</td>
                                <td>${p.unit || 'units'}</td>
                                <td>
                                    <button class="btn btn-danger btn-sm" onclick="openProductionDeleteModal(${p.id}, '${p.materialName.replace(/'/g, "\\'")}')">Delete</button>
                                </td>
                            </tr>
                        `).join("")
                    }
                </tbody>
            </table>
        </div>
    `;
}

// ===============================
// Core Production Logic
// ===============================
function processProduction() {
    const materialId = document.getElementById("rawMaterialSelect").value;
    const quantityUsed = parseInt(document.getElementById("productionQty").value);

    if (!materialId || !quantityUsed || quantityUsed <= 0) {
        showToast('Please enter valid production quantity', 'error');
        return;
    }

    const material = inventory.find(item => item.id == materialId);

    if (!material) {
        showToast('Material not found', 'error');
        return;
    }

    // Prevent negative inventory
    if (material.quantity < quantityUsed) {
        showToast('Insufficient stock for production', 'error');
        return;
    }

    // Deduct stock
    material.quantity -= quantityUsed;

    // Create production record
    const productionRecord = {
        id: Date.now(),
        materialId: material.id,
        materialName: material.name,
        quantityUsed: quantityUsed,
        unit: material.unit,
        date: new Date().toLocaleString()
    };

    productions.push(productionRecord);

    // Save updates
    saveInventory();
    saveProductions();

    // Re-render UI
    renderInventory();
    renderProduction();
    renderDashboard();

    // Clear input
    document.getElementById('productionQty').value = '';
    
    showToast('Production processed successfully!', 'success');
}

// ===============================
// Delete Production (with modal)
// ===============================
function openProductionDeleteModal(id, materialName) {
    document.getElementById('deleteItemName').textContent = materialName + ' production record';
    document.getElementById('deleteModal').classList.add('active');
    
    const confirmBtn = document.querySelector('.modal-footer .btn-danger');
    confirmBtn.onclick = function() {
        deleteProduction(id);
    };
}

function deleteProduction(id) {
    productions = productions.filter(p => p.id !== id);
    saveProductions();
    renderProduction();
    renderDashboard();
    closeDeleteModal();
    showToast('Production record deleted!', 'success');
}

