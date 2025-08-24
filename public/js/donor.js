// Donor Dashboard Functionality

let charities = [];
let donations = [];
let selectedCharity = null;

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
    if (tabName === 'browse' && charities.length === 0) {
        loadCharities();
    } else if (tabName === 'donations' && donations.length === 0) {
        loadDonations();
    }
}

// Load approved charities
async function loadCharities() {
    try {
        document.getElementById('charitiesLoading').style.display = 'block';
        
        const response = await axios.get('/charities');
        charities = response.data.charities || response.data; // Handle both paginated and simple response
        
        displayCharities();
        document.getElementById('charitiesLoading').style.display = 'none';
    } catch (error) {
        console.error('Failed to load charities:', error);
        showAlert('Failed to load charities');
        document.getElementById('charitiesLoading').style.display = 'none';
    }
}

// Display charities
function displayCharities(filteredCharities = null) {
    const container = document.getElementById('charitiesList');
    const charitiesToShow = filteredCharities || charities;
    
    if (charitiesToShow.length === 0) {
        container.innerHTML = '<p class="no-data">No approved charities found.</p>';
        return;
    }
    
    const html = charitiesToShow.map(charity => `
        <div class="charity-card approved">
            <div class="card-header">
                <h3>${charity.orgName}</h3>
                <span class="status-badge status-approved">APPROVED</span>
            </div>
            
            <div class="card-content">
                <p><strong>Mission:</strong> ${charity.mission || 'Not provided'}</p>
                <p><strong>Location:</strong> ${charity.location || 'Not specified'}</p>
                <p><strong>Category:</strong> ${charity.category || 'Other'}</p>
                <p><strong>Goal:</strong> ₹${charity.goalAmount || 'Not specified'}</p>
                ${charity.totalRaised ? `<p><strong>Raised:</strong> ₹${charity.totalRaised}</p>` : ''}
                <p><strong>Contact:</strong> ${charity.user ? charity.user.name : 'Not available'}</p>
            </div>
            
            <div class="card-actions">
                <button onclick="openDonationModal('${charity.id}')" class="btn btn-success">
                    💚 Donate Now
                </button>
                <button onclick="viewCharityDetails('${charity.id}')" class="btn btn-secondary">
                    📋 View Details
                </button>
            </div>
        </div>
    `).join('');
    
    container.innerHTML = html;
}

// Filter charities
function filterCharities() {
    const nameFilter = document.getElementById('searchName').value.toLowerCase();
    const locationFilter = document.getElementById('searchLocation').value.toLowerCase();
    
    const filtered = charities.filter(charity => {
        const matchesName = !nameFilter || charity.orgName.toLowerCase().includes(nameFilter);
        const matchesLocation = !locationFilter || (charity.location && charity.location.toLowerCase().includes(locationFilter));
        return matchesName && matchesLocation;
    });
    
    displayCharities(filtered);
}

// Clear filters
function clearFilters() {
    document.getElementById('searchName').value = '';
    document.getElementById('searchLocation').value = '';
    displayCharities();
}

// Open donation modal
function openDonationModal(charityId) {
    selectedCharity = charities.find(c => c.id === charityId);
    if (!selectedCharity) return;
    
    document.getElementById('selectedCharity').innerHTML = `
        <div class="selected-charity">
            <h4>Donating to: ${selectedCharity.orgName}</h4>
            <p>${selectedCharity.mission || 'Making a positive impact'}</p>
        </div>
    `;
    
    document.getElementById('donationModal').classList.remove('hidden');
    document.getElementById('donationAmount').focus();
}

// Close donation modal
function closeDonationModal() {
    document.getElementById('donationModal').classList.add('hidden');
    document.getElementById('donationForm').reset();
    selectedCharity = null;
}

// Handle donation form submission with Razorpay
document.addEventListener('DOMContentLoaded', function() {
    const donationForm = document.getElementById('donationForm');
    if (donationForm) {
        donationForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            if (!selectedCharity) return;
            
            const amount = parseFloat(document.getElementById('donationAmount').value);
            
            if (amount < 1) {
                showAlert('Minimum donation amount is ₹1');
                return;
            }
            
            try {
                // Step 1: Create Razorpay order
                showAlert('Creating payment order...', 'success');
                
                const orderResponse = await axios.post('/donations/create-order', {
                    charityId: selectedCharity.id,
                    amount: amount
                });
                
                console.log('Order created:', orderResponse.data);
                
                // Step 2: Open Razorpay checkout
                await openRazorpayCheckout(orderResponse.data, amount);
                
            } catch (error) {
                console.error('Donation failed:', error);
                showAlert('Failed to create payment order. Please try again.');
            }
        });
    }
});

// Open Razorpay checkout
async function openRazorpayCheckout(orderData, amount) {
    try {
        // Get Razorpay configuration
        const configResponse = await axios.get('/config/razorpay');
        const { keyId } = configResponse.data;
        
        // Get current user info
        const user = await getCurrentUser();
        
        const options = {
            key: keyId,
            amount: orderData.amount, // Amount in paise
            currency: orderData.currency,
            name: 'Charity Donation Platform',
            description: `Donation to ${orderData.charity.name}`,
            order_id: orderData.razorpayOrderId,
            handler: async function(response) {
                // Payment successful callback
                console.log('Payment successful:', response);
                await handlePaymentSuccess(orderData.donationId, response);
            },
            prefill: {
                name: user.name,
                email: user.email,
                contact: user.phone || ''
            },
            notes: {
                charity_name: orderData.charity.name,
                donation_id: orderData.donationId
            },
            theme: {
                color: '#3498db'
            },
            modal: {
                ondismiss: function() {
                    console.log('Payment cancelled by user');
                    showAlert('Payment cancelled', 'error');
                    closeDonationModal();
                }
            }
        };
        
        // Check if Razorpay is loaded
        if (typeof Razorpay === 'undefined') {
            // Fallback for mock mode
            console.log('Razorpay not loaded, using mock payment');
            setTimeout(async () => {
                const mockResponse = {
                    razorpay_order_id: orderData.razorpayOrderId,
                    razorpay_payment_id: 'pay_mock_' + Date.now(),
                    razorpay_signature: 'mock_signature_' + Date.now()
                };
                await handlePaymentSuccess(orderData.donationId, mockResponse);
            }, 2000);
            return;
        }
        
        const rzp = new Razorpay(options);
        
        rzp.on('payment.failed', function(response) {
            console.error('Payment failed:', response.error);
            showAlert(`Payment failed: ${response.error.description}`, 'error');
            closeDonationModal();
        });
        
        // Close donation modal and open Razorpay
        closeDonationModal();
        rzp.open();
        
    } catch (error) {
        console.error('Razorpay checkout error:', error);
        showAlert('Failed to open payment gateway');
    }
}

// Handle successful payment
async function handlePaymentSuccess(donationId, razorpayResponse) {
    try {
        showAlert('Verifying payment...', 'success');
        
        const confirmResponse = await axios.post('/donations/confirm', {
            donationId: donationId,
            razorpayOrderId: razorpayResponse.razorpay_order_id,
            razorpayPaymentId: razorpayResponse.razorpay_payment_id,
            razorpaySignature: razorpayResponse.razorpay_signature
        });
        
        if (confirmResponse.data.success) {
            showAlert(`Payment successful! ₹${confirmResponse.data.donation.amount} donated to ${confirmResponse.data.donation.charity}`, 'success');
            
            // Refresh donations if on that tab
            if (!document.getElementById('donationsTab').classList.contains('hidden')) {
                loadDonations();
            }
        } else {
            showAlert('Payment verification failed', 'error');
        }
        
    } catch (error) {
        console.error('Payment confirmation failed:', error);
        showAlert('Payment confirmation failed. Please contact support.');
    }
}

// Load user's donations
async function loadDonations() {
    try {
        document.getElementById('donationsLoading').style.display = 'block';
        
        const response = await axios.get('/donations/me');
        donations = response.data;
        
        displayDonations();
        document.getElementById('donationsLoading').style.display = 'none';
    } catch (error) {
        console.error('Failed to load donations:', error);
        showAlert('Failed to load donation history');
        document.getElementById('donationsLoading').style.display = 'none';
    }
}

// Display donations
function displayDonations() {
    const container = document.getElementById('donationsList');
    
    if (donations.length === 0) {
        container.innerHTML = '<p class="no-data">No donations found. Make your first donation!</p>';
        return;
    }
    
    const html = donations.map(donation => `
        <div class="donation-card">
            <div class="card-header">
                <h3>₹${donation.amount}</h3>
                <span class="status-badge status-${donation.paymentStatus}">${donation.paymentStatus.toUpperCase()}</span>
            </div>
            
            <div class="card-content">
                <p><strong>Charity:</strong> ${donation.charity ? donation.charity.orgName : 'Unknown'}</p>
                <p><strong>Date:</strong> ${new Date(donation.createdAt).toLocaleDateString()}</p>
                <p><strong>Status:</strong> ${donation.paymentStatus}</p>
            </div>
        </div>
    `).join('');
    
    container.innerHTML = html;
}

// View charity details
function viewCharityDetails(charityId) {
    const charity = charities.find(c => c.id === charityId);
    if (!charity) return;
    
    showAlert(`Viewing details for ${charity.orgName}. Full details page coming soon!`, 'success');
}

// Make functions global
window.showTab = showTab;
window.loadCharities = loadCharities;
window.loadDonations = loadDonations;
window.filterCharities = filterCharities;
window.clearFilters = clearFilters;
window.openDonationModal = openDonationModal;
window.closeDonationModal = closeDonationModal;
window.viewCharityDetails = viewCharityDetails;
