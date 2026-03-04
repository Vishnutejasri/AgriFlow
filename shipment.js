// ===============================
// AgriFlow - Shipment Module
// ===============================

// Load shipments from localStorage
let shipments = JSON.parse(localStorage.getItem("shipments")) || [];

// Save shipments to localStorage
function saveShipments() {
    localStorage.setItem("shipments", JSON.stringify(shipments));
}

// ===============================
// Render Shipment Section
// ===============================
function renderShipments() {
    const section = document.getElementById("shipments");

    section.innerHTML = `
        <div class="page-header">
            <h2>Shipment Management</h2>
            <p>Manage and track your shipments</p>
        </div>

        <div class="form-panel">
            <div class="form-row">
                <div class="form-group" style="flex: 2;">
                    <select class="form-input form-select" id="shipmentProductSelect">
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
                <div class="form-group" style="max-width: 130px;">
                    <input type="number" class="form-input" id="shipmentQty" placeholder="Quantity" min="1">
                </div>
                <div class="form-group" style="flex: 2;">
                    <input type="text" class="form-input" id="shipmentDestination" placeholder="Destination">
                </div>
                <button class="btn btn-primary" onclick="createShipment()">Create Shipment</button>
            </div>
        </div>

        <div class="table-wrapper">
            <table class="data-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Product</th>
                        <th>Quantity</th>
                        <th>Destination</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${shipments.length === 0 
                        ? `<tr>
                            <td colspan="6">
                                <div class="empty-state">
                                    <div class="empty-icon">🚚</div>
                                    <p class="empty-text">No shipment records yet</p>
                                </div>
                            </td>
                        </tr>`
                        : shipments.map(s => `
                            <tr>
                                <td><strong>#${s.id}</strong></td>
                                <td><strong>${s.productName}</strong></td>
                                <td>${s.quantity.toLocaleString()}</td>
                                <td>${s.destination}</td>
                                <td>${renderStatusBadge(s.status)}</td>
                                <td>
                                    ${renderShipmentActionButtons(s)}
                                </td>
                            </tr>
                        `).join("")
                    }
                </tbody>
            </table>
        </div>
    `;
}

// Status badge renderer
function renderStatusBadge(status) {
    const statusClass = status.toLowerCase().replace(' ', '-');
    return `<span class="status-badge ${statusClass}">${status}</span>`;
}

// ===============================
// Create Shipment
// ===============================
function createShipment() {
    const productId = document.getElementById("shipmentProductSelect").value;
    const quantity = parseInt(document.getElementById("shipmentQty").value);
    const destination = document.getElementById("shipmentDestination").value.trim();

    if (!quantity || quantity <= 0 || !destination) {
        showToast('Please enter valid shipment details', 'error');
        return;
    }

    const product = inventory.find(item => item.id == productId);

    if (!product) {
        showToast('Product not found', 'error');
        return;
    }

    // Prevent negative stock
    if (product.quantity < quantity) {
        showToast('Insufficient stock for shipment', 'error');
        return;
    }

    // Deduct stock immediately
    product.quantity -= quantity;

    const newShipment = {
        id: Date.now(),
        productId: product.id,
        productName: product.name,
        quantity: quantity,
        destination: destination,
        status: "Pending",
        date: new Date().toLocaleString()
    };

    shipments.push(newShipment);

    saveInventory();
    saveShipments();

    renderInventory();
    renderShipments();
    renderDashboard();

    // Clear inputs
    document.getElementById('shipmentQty').value = '';
    document.getElementById('shipmentDestination').value = '';

    showToast('Shipment created successfully!', 'success');
}

// ===============================
// Update Shipment Status
// ===============================
function updateShipmentStatus(id, newStatus) {
    const shipment = shipments.find(s => s.id == id);

    if (!shipment) return;

    shipment.status = newStatus;

    saveShipments();
    renderShipments();
    renderDashboard();

    if (newStatus === 'Delivered') {
        showToast('Shipment marked as delivered!', 'success');
    } else {
        showToast('Shipment status updated!', 'success');
    }
}

// ===============================
// Delete Shipment (with modal)
// ===============================
function openShipmentDeleteModal(id, productName) {
    document.getElementById('deleteItemName').textContent = productName;
    document.getElementById('deleteModal').classList.add('active');
    
    const confirmBtn = document.querySelector('.modal-footer .btn-danger');
    confirmBtn.onclick = function() {
        deleteShipment(id);
    };
}

function deleteShipment(id) {
    shipments = shipments.filter(s => s.id !== id);
    saveShipments();
    renderShipments();
    renderDashboard();
    closeDeleteModal();
    showToast('Shipment deleted successfully!', 'success');
}

// ===============================
// Action Buttons Renderer
// ===============================
function renderShipmentActionButtons(shipment) {
    let buttons = '';
    
    if (shipment.status === "Pending") {
        buttons += `<button class="btn btn-primary btn-sm" onclick="updateShipmentStatus(${shipment.id}, 'In Transit')" style="margin-right: 6px;">Start</button>`;
    } else if (shipment.status === "In Transit") {
        buttons += `<button class="btn btn-success btn-sm" onclick="updateShipmentStatus(${shipment.id}, 'Delivered')" style="margin-right: 6px;">Deliver</button>`;
    }
    
    buttons += `<button class="btn btn-danger btn-sm" onclick="openShipmentDeleteModal(${shipment.id}, '${shipment.productName.replace(/'/g, "\\'")}')">Delete</button>`;
    
    return buttons;
}

