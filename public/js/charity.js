// Charity Dashboard Functionality

let profile = null;
let donations = [];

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
    if (tabName === 'donations' && donations.length === 0) {
        loadDonations();
    } else if (tabName === 'impact') {
        loadImpactReport();
    }
}

// Load charity profile
async function loadProfile() {
    try {
        const response = await axios.get('/charities/me/profile');
        profile = response.data;
        
        displayProfile();
        displayProfileStatus();
    } catch (error) {
        console.error('Failed to load profile:', error);
        showAlert('Failed to load profile');
    }
}

// Display profile in form
function displayProfile() {
    if (!profile) return;
    
    document.getElementById('orgName').value = profile.orgName || '';
    document.getElementById('mission').value = profile.mission || '';
    document.getElementById('location').value = profile.location || '';
    document.getElementById('goalAmount').value = profile.goalAmount || '';
    document.getElementById('projects').value = profile.projects || '';
    
    // Set category if available
    const categorySelect = document.getElementById('category');
    if (categorySelect && profile.category) {
        categorySelect.value = profile.category;
    }
}

// Display profile status
function displayProfileStatus() {
    const statusContainer = document.getElementById('profileStatus');
    
    if (!profile) return;
    
    let statusClass = 'status-' + profile.status;
    let statusMessage = '';
    
    switch (profile.status) {
        case 'pending':
            statusMessage = '⏳ Your charity application is under review. You\'ll be notified once it\'s approved.';
            break;
        case 'approved':
            statusMessage = '✅ Your charity is approved! Donors can now find and donate to your organization.';
            break;
        case 'rejected':
            statusMessage = '❌ Your charity application was not approved. Please contact support for more information.';
            break;
    }
    
    statusContainer.innerHTML = `
        <div class="profile-status-card ${statusClass}">
            <p>${statusMessage}</p>
        </div>
    `;
}

// Handle profile form submission
document.addEventListener('DOMContentLoaded', function() {
    const profileForm = document.getElementById('profileForm');
    if (profileForm) {
        profileForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const formData = new FormData(this);
            const profileData = {
                orgName: formData.get('orgName'),
                mission: formData.get('mission'),
                location: formData.get('location'),
                goalAmount: formData.get('goalAmount'),
                projects: formData.get('projects'),
                category: formData.get('category')
            };
            
            try {
                await axios.put('/charities/me/profile', profileData);
                showAlert('Profile updated successfully!', 'success');
                
                // Reload profile to get updated data
                await loadProfile();
            } catch (error) {
                console.error('Profile update failed:', error);
                showAlert('Failed to update profile');
            }
        });
    }
    
    // Handle impact form submission
    const impactForm = document.getElementById('impactForm');
    if (impactForm) {
        impactForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const impactReport = document.getElementById('impactReport').value;
            
            try {
                await axios.put('/charities/me/impact', { impactReport });
                showAlert('Impact report updated successfully!', 'success');
                
                // Show updated impact report
                loadImpactReport();
            } catch (error) {
                console.error('Impact report update failed:', error);
                showAlert('Failed to update impact report');
            }
        });
    }
});

// Load received donations
async function loadDonations() {
    try {
        document.getElementById('donationsLoading').style.display = 'block';
        
        const response = await axios.get('/donations/charity/me');
        donations = response.data;
        
        displayDonationsStats();
        displayDonations();
        document.getElementById('donationsLoading').style.display = 'none';
    } catch (error) {
        console.error('Failed to load donations:', error);
        showAlert('Failed to load donations');
        document.getElementById('donationsLoading').style.display = 'none';
    }
}

// Display donation statistics
function displayDonationsStats() {
    const statsContainer = document.getElementById('donationsStats');
    
    if (donations.length === 0) {
        statsContainer.innerHTML = '<p class="no-data">No donations received yet.</p>';
        return;
    }
    
    const totalAmount = donations.reduce((sum, donation) => sum + parseFloat(donation.amount), 0);
    const totalDonations = donations.length;
    const averageDonation = totalAmount / totalDonations;
    
    statsContainer.innerHTML = `
        <div class="stats-grid">
            <div class="stat-card">
                <h3>$${totalAmount.toFixed(2)}</h3>
                <p>Total Raised</p>
            </div>
            <div class="stat-card">
                <h3>${totalDonations}</h3>
                <p>Total Donations</p>
            </div>
            <div class="stat-card">
                <h3>$${averageDonation.toFixed(2)}</h3>
                <p>Average Donation</p>
            </div>
        </div>
    `;
}

// Display donations list
function displayDonations() {
    const container = document.getElementById('donationsList');
    
    if (donations.length === 0) {
        container.innerHTML = '<p class="no-data">No donations received yet. Share your charity profile to start receiving donations!</p>';
        return;
    }
    
    const html = donations.map(donation => `
        <div class="donation-card">
            <div class="card-header">
                <h3>$${donation.amount}</h3>
                <span class="status-badge status-completed">RECEIVED</span>
            </div>
            
            <div class="card-content">
                <p><strong>Donor:</strong> ${donation.user ? donation.user.name : 'Anonymous'}</p>
                <p><strong>Email:</strong> ${donation.user ? donation.user.email : 'Not available'}</p>
                <p><strong>Date:</strong> ${new Date(donation.createdAt).toLocaleDateString()}</p>
                <p><strong>Time:</strong> ${new Date(donation.createdAt).toLocaleTimeString()}</p>
            </div>
            
            <div class="card-actions">
                <button onclick="sendThankYou('${donation.user ? donation.user.email : ''}', '${donation.user ? donation.user.name : 'Anonymous'}')" class="btn btn-secondary">
                    💌 Send Thank You
                </button>
            </div>
        </div>
    `).join('');
    
    container.innerHTML = html;
}

// Load impact report
async function loadImpactReport() {
    if (!profile) return;
    
    const impactTextarea = document.getElementById('impactReport');
    const impactPreview = document.getElementById('impactPreview');
    const impactContent = document.getElementById('impactContent');
    
    if (profile.impactReport) {
        impactTextarea.value = profile.impactReport;
        impactContent.innerHTML = profile.impactReport.replace(/\n/g, '<br>');
        impactPreview.classList.remove('hidden');
    } else {
        impactTextarea.value = '';
        impactPreview.classList.add('hidden');
    }
}

// Send thank you (placeholder)
function sendThankYou(email, name) {
    if (email) {
        showAlert(`Thank you message would be sent to ${name} (${email})`, 'success');
    } else {
        showAlert('Cannot send thank you - donor information not available', 'error');
    }
    // In a real app, this would trigger an email
}

// Make functions global
window.showTab = showTab;
window.loadProfile = loadProfile;
window.loadDonations = loadDonations;
window.sendThankYou = sendThankYou;
