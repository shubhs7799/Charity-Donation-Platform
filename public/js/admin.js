// Admin Dashboard Functionality

let charities = [];
let users = [];

// Tab management
function showTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.add('hidden');
    });
    
    // Remove active class from all buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected tab
    document.getElementById(tabName + 'Tab').classList.remove('hidden');
    event.target.classList.add('active');
    
    // Load data if needed
    if (tabName === 'charities' && charities.length === 0) {
        loadCharities();
    } else if (tabName === 'users' && users.length === 0) {
        loadUsers();
    }
}

// Load charities
async function loadCharities() {
    try {
        document.getElementById('charitiesLoading').style.display = 'block';
        
        const response = await api.admin.getCharities();
        charities = response.data;
        
        displayCharities();
        document.getElementById('charitiesLoading').style.display = 'none';
    } catch (error) {
        console.error('Failed to load charities:', error);
        showAlert('Failed to load charities');
        document.getElementById('charitiesLoading').style.display = 'none';
    }
}

// Display charities
function displayCharities() {
    const container = document.getElementById('charitiesList');
    
    if (charities.length === 0) {
        container.innerHTML = '<p class="no-data">No charity applications found.</p>';
        return;
    }
    
    const html = charities.map(charity => `
        <div class="charity-card ${charity.status}">
            <div class="card-header">
                <h3>${charity.orgName}</h3>
                <span class="status-badge status-${charity.status}">${charity.status.toUpperCase()}</span>
            </div>
            
            <div class="card-content">
                <p><strong>Contact:</strong> ${charity.user.name} (${charity.user.email})</p>
                <p><strong>Location:</strong> ${charity.location || 'Not specified'}</p>
                <p><strong>Goal:</strong> $${charity.goalAmount || 'Not specified'}</p>
                <p><strong>Mission:</strong> ${charity.mission || 'Not provided'}</p>
                <p><strong>Applied:</strong> ${new Date(charity.createdAt).toLocaleDateString()}</p>
            </div>
            
            ${charity.status === 'pending' ? `
                <div class="card-actions">
                    <button onclick="approveCharity('${charity.id}')" class="btn btn-success">
                        ✓ Approve
                    </button>
                    <button onclick="rejectCharity('${charity.id}')" class="btn btn-danger">
                        ✗ Reject
                    </button>
                </div>
            ` : ''}
        </div>
    `).join('');
    
    container.innerHTML = html;
}

// Load users
async function loadUsers() {
    try {
        document.getElementById('usersLoading').style.display = 'block';
        
        const response = await api.admin.getUsers();
        users = response.data;
        
        displayUsers();
        document.getElementById('usersLoading').style.display = 'none';
    } catch (error) {
        console.error('Failed to load users:', error);
        showAlert('Failed to load users');
        document.getElementById('usersLoading').style.display = 'none';
    }
}

// Display users
function displayUsers() {
    const container = document.getElementById('usersList');
    
    if (users.length === 0) {
        container.innerHTML = '<p class="no-data">No users found.</p>';
        return;
    }
    
    const html = users.map(user => `
        <div class="user-card">
            <div class="card-header">
                <h3>${user.name}</h3>
                <span class="role-badge role-${user.role}">${user.role.toUpperCase()}</span>
            </div>
            
            <div class="card-content">
                <p><strong>Email:</strong> ${user.email}</p>
                <p><strong>Role:</strong> ${user.role}</p>
                <p><strong>Joined:</strong> ${new Date(user.createdAt).toLocaleDateString()}</p>
            </div>
        </div>
    `).join('');
    
    container.innerHTML = html;
}

// Approve charity
async function approveCharity(charityId) {
    if (!confirm('Are you sure you want to approve this charity?')) {
        return;
    }
    
    try {
        await api.admin.approveCharity(charityId);
        showAlert('Charity approved successfully!', 'success');
        
        // Update local data
        const charity = charities.find(c => c.id === charityId);
        if (charity) {
            charity.status = 'approved';
            displayCharities();
        }
    } catch (error) {
        console.error('Failed to approve charity:', error);
        showAlert('Failed to approve charity');
    }
}

// Reject charity
async function rejectCharity(charityId) {
    if (!confirm('Are you sure you want to reject this charity?')) {
        return;
    }
    
    try {
        await api.admin.rejectCharity(charityId);
        showAlert('Charity rejected', 'success');
        
        // Update local data
        const charity = charities.find(c => c.id === charityId);
        if (charity) {
            charity.status = 'rejected';
            displayCharities();
        }
    } catch (error) {
        console.error('Failed to reject charity:', error);
        showAlert('Failed to reject charity');
    }
}

// Make functions global
window.showTab = showTab;
window.loadCharities = loadCharities;
window.loadUsers = loadUsers;
window.approveCharity = approveCharity;
window.rejectCharity = rejectCharity;
