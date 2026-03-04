// ===============================
// AgriFlow - Inventory Module
// ===============================

// Search and sort state
let inventorySearchTerm = '';
let inventorySortOrder = 'default';

// Save inventory to localStorage
function saveInventory() {
    localStorage.setItem("inventory", JSON.stringify(inventory));
}

// Add new inventory item
function addInventoryItem(name, quantity, unit, minLevel) {
    const newItem = {
        id: Date.now(),
        name,
        quantity,
        unit,
        minLevel
    };

    inventory.push(newItem);
    saveInventory();
    renderInventory();
    renderDashboard();
    showToast('Item added successfully!', 'success');
}

// Delete inventory item (with modal)
let deleteItemId = null;

function openDeleteModal(id, name) {
    deleteItemId = id;
    document.getElementById('deleteItemName').textContent = name;
    document.getElementById('deleteModal').classList.add('active');
}

function closeDeleteModal() {
    deleteItemId = null;
    document.getElementById('deleteModal').classList.remove('active');
}

function confirmDelete() {
    if (deleteItemId) {
        inventory = inventory.filter(item => item.id !== deleteItemId);
        saveInventory();
        renderInventory();
        renderDashboard();
        closeDeleteModal();
        showToast('Item deleted successfully!', 'success');
    }
}

// Search functionality
function setInventorySearch(term) {
    inventorySearchTerm = term.toLowerCase();
    renderInventory();
}

// Sort functionality
function setInventorySort(order) {
    inventorySortOrder = order;
    renderInventory();
}

// ===============================
// Render Inventory Section
// ===============================
function renderInventory() {
    const section = document.getElementById("inventory");

    // Filter inventory based on search
    let filteredInventory = inventory.filter(item => {
        if (!inventorySearchTerm) return true;
        return item.name.toLowerCase().includes(inventorySearchTerm);
    });

    // Sort inventory
    if (inventorySortOrder === 'asc') {
        filteredInventory = [...filteredInventory].sort((a, b) => a.quantity - b.quantity);
    } else if (inventorySortOrder === 'desc') {
        filteredInventory = [...filteredInventory].sort((a, b) => b.quantity - a.quantity);
    }

    section.innerHTML = `
        <div class="page-header">
            <h2>Inventory Management</h2>
            <p>Manage your agricultural inventory items</p>
        </div>

        <div class="form-panel">
            <div class="form-row">
                <div class="search-box">
                    <input type="text" 
                           id="inventorySearch" 
                           placeholder="Search inventory by name..." 
                           value="${inventorySearchTerm}"
                           oninput="setInventorySearch(this.value)">
                </div>
                
                <div class="sort-group">
                    <span class="sort-label">Sort:</span>
                    <button class="btn btn-secondary btn-sm" onclick="setInventorySort('asc')">↑ Low to High</button>
                    <button class="btn btn-secondary btn-sm" onclick="setInventorySort('desc')">↓ High to Low</button>
                    <button class="btn btn-secondary btn-sm" onclick="setInventorySort('default')">↺ Reset</button>
                </div>
            </div>
        </div>

        <div class="form-panel">
            <div class="form-row">
                <div class="form-group">
                    <input type="text" class="form-input" id="newItemName" placeholder="Item Name">
                </div>
                <div class="form-group" style="max-width: 130px;">
                    <input type="number" class="form-input" id="newItemQuantity" placeholder="Quantity" min="0">
                </div>
                <div class="form-group" style="max-width: 130px;">
                    <select class="form-input form-select" id="newItemUnit">
                        <option value="tons">Tons</option>
                        <option value="kg">Kg</option>
                        <option value="units">Units</option>
                        <option value="liters">Liters</option>
                    </select>
                </div>
                <div class="form-group" style="max-width: 130px;">
                    <input type="number" class="form-input" id="newItemMinLevel" placeholder="Min Level" min="0">
                </div>
                <button class="btn btn-primary" onclick="addNewItem()">+ Add Item</button>
            </div>
        </div>

        <div class="table-wrapper">
            <table class="data-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Item Name</th>
                        <th>Quantity</th>
                        <th>Unit</th>
                        <th>Min Level</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${filteredInventory.length === 0 
                        ? `<tr>
                            <td colspan="7">
                                <div class="empty-state">
                                    <div class="empty-icon">📦</div>
                                    <p class="empty-text">${inventorySearchTerm ? 'No items match your search' : 'No inventory items yet'}</p>
                                </div>
                            </td>
                        </tr>`
                        : filteredInventory.map(item => {
                            const isLowStock = item.quantity <= item.minLevel;
                            return `
                                <tr class="${isLowStock ? 'low-stock' : ''}">
                                    <td><strong>#${item.id}</strong></td>
                                    <td><strong>${item.name}</strong></td>
                                    <td>${item.quantity.toLocaleString()}</td>
                                    <td>${item.unit}</td>
                                    <td>${item.minLevel}</td>
                                    <td>
                                        ${isLowStock 
                                            ? '<span class="status-badge pending">Low Stock</span>' 
                                            : '<span class="status-badge delivered">OK</span>'}
                                    </td>
                                    <td>
                                        <button class="btn btn-danger btn-sm" onclick="openDeleteModal(${item.id}, '${item.name.replace(/'/g, "\\'")}')">Delete</button>
                                    </td>
                                </tr>
                            `;
                        }).join("")
                    }
                </tbody>
            </table>
        </div>
    `;
}

// Add new item from form
function addNewItem() {
    const name = document.getElementById('newItemName').value.trim();
    const quantity = parseInt(document.getElementById('newItemQuantity').value);
    const unit = document.getElementById('newItemUnit').value;
    const minLevel = parseInt(document.getElementById('newItemMinLevel').value);

    if (!name || !quantity || quantity < 0) {
        showToast('Please enter valid item details', 'error');
        return;
    }

    addInventoryItem(name, quantity, unit, minLevel || 0);

    // Clear form
    document.getElementById('newItemName').value = '';
    document.getElementById('newItemQuantity').value = '';
    document.getElementById('newItemMinLevel').value = '';
}

// Toast notification function
function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    
    container.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3000);
}

