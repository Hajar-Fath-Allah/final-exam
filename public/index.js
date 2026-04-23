const API_URL = '/api/persons';
const customerForm = document.getElementById('customer-form');
const listContainer = document.getElementById('customer-list-container');
const deleteBtn = document.getElementById('btn-delete');
const saveBtn = document.getElementById('btn-save');
const idField = document.getElementById('field-id');

// Load data on startup
document.addEventListener('DOMContentLoaded', loadCustomers);

async function loadCustomers() {
    try {
        const response = await fetch(API_URL);
        const data = await response.json();
        renderList(data);
    } catch (err) {
        listContainer.innerHTML = '<p>Error loading data.</p>';
    }
}

function renderList(customers) {
    if (customers.length === 0) {
        listContainer.innerHTML = '<p>No records found.</p>';
        return;
    }
    const html = customers.map(person => `
        <div class="customer-card" onclick='selectCustomer(${JSON.stringify(person)})'>
            <strong>${person.first_name} ${person.last_name}</strong>
            <p>${person.email}</p>
        </div>
    `).join('');
    listContainer.innerHTML = html;
}

// Show the Grey Delete button ONLY when a customer is selected
window.selectCustomer = function(person) {
    idField.value = person.id;
    document.getElementById('first_name').value = person.first_name;
    document.getElementById('last_name').value = person.last_name;
    document.getElementById('email').value = person.email;
    document.getElementById('phone').value = person.phone || '';
    if (person.birth_date) {
        document.getElementById('birth_date').value = person.birth_date.split('T')[0];
    }

    deleteBtn.style.display = 'inline-block'; // Make button visible
    saveBtn.textContent = 'Update Customer';
};

function resetForm() {
    customerForm.reset();
    idField.value = '';
    deleteBtn.style.display = 'none'; // Hide button again
    saveBtn.textContent = 'Save Customer';
}

document.getElementById('btn-clear').addEventListener('click', resetForm);

// Handle Delete logic
deleteBtn.addEventListener('click', async () => {
    const id = idField.value;
    if (id && confirm('Are you sure you want to delete this customer?')) {
        await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        resetForm();
        loadCustomers();
    }
});

// Handle Save/Update logic
customerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = idField.value;
    const payload = {
        first_name: document.getElementById('first_name').value,
        last_name: document.getElementById('last_name').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        birth_date: document.getElementById('birth_date').value || null
    };

    const method = id ? 'PUT' : 'POST';
    const url = id ? `${API_URL}/${id}` : API_URL;

    const res = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });

    if (res.ok) {
        resetForm();
        loadCustomers();
    }
});