// Donor dashboard functionality with Cashfree integration

let currentUser = null;
let charities = [];
let donations = [];

// Initialize donor dashboard
document.addEventListener('DOMContentLoaded', async () => {
    try {
        // Check authentication
        const token = localStorage.getItem('authToken');
        if (!token) {
            window.location.href = '/pages/login.html';
            return;
        }

        // Get current user
        const userResponse = await axios.get('/api/auth/me');
        currentUser = userResponse.data.user;

        if (currentUser.role !== 'user') {
            alert('Access denied. This page is for donors only.');
            window.location.href = '/pages/login.html';
            return;
        }

        // Initialize dashboard
        await loadCharities();
        await loadDonations();
        updateUserInfo();
        
        // Check for payment success from URL
        checkPaymentStatus();
        
    } catch (error) {
        console.error('Dashboard initialization error:', error);
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            window.location.href = '/pages/login.html';
        }
    }
});

// Check payment status from URL parameters
function checkPaymentStatus() {
    const urlParams = new URLSearchParams(window.location.search);
    const paymentStatus = urlParams.get('payment');
    const message = urlParams.get('message');
    
    if (paymentStatus) {
        let alertType = 'info';
        let alertMessage = message || 'Payment status updated';
        
        switch (paymentStatus) {
            case 'success':
                alertType = 'success';
                alertMessage = message || 'Payment completed successfully! Thank you for your donation.';
                // Reload donations to show the updated status
                setTimeout(() => loadDonations(), 1000);
                break;
            case 'failed':
                alertType = 'error';
                alertMessage = message || 'Payment failed. Please try again.';
                break;
            case 'cancelled':
                alertType = 'warning';
                alertMessage = message || 'Payment was cancelled. You can try again anytime.';
                break;
            case 'pending':
                alertType = 'info';
                alertMessage = message || 'Payment is still processing. Please wait...';
                break;
            case 'timeout':
                alertType = 'warning';
                alertMessage = message || 'Payment session expired. Please try again.';
                break;
            case 'error':
                alertType = 'error';
                alertMessage = message || 'Payment processing error occurred.';
                break;
        }
        
        showAlert(alertMessage, alertType);
        
        // Clean up URL
        window.history.replaceState({}, document.title, window.location.pathname);
    }
}

// Check order status
async function checkOrderStatus(orderId) {
    try {
        const response = await axios.post('/api/donations/verify', { orderId });
        if (response.data.success) {
            showAlert('Payment verified successfully!', 'success');
            await loadDonations();
        }
    } catch (error) {
        console.error('Error checking order status:', error);
    }
}

// Update user information display
function updateUserInfo() {
    const userNameElement = document.getElementById('userName');
    if (userNameElement && currentUser) {
        userNameElement.textContent = currentUser.name;
    }
}

// Load approved charities
async function loadCharities() {
    try {
        const response = await axios.get('/api/charities');
        
        // Handle the response format - it returns an object with charities array
        if (response.data && response.data.charities) {
            charities = response.data.charities;
        } else if (Array.isArray(response.data)) {
            // Fallback if it returns array directly
            charities = response.data;
        } else {
            console.error('Unexpected response format:', response.data);
            charities = [];
        }
        
        console.log('Charities loaded:', charities.length);
        displayCharities();
    } catch (error) {
        console.error('Error loading charities:', error);
        showAlert('Failed to load charities', 'error');
        charities = []; // Set empty array as fallback
        displayCharities();
    }
}

// Display charities in the UI
function displayCharities() {
    const charitiesContainer = document.getElementById('charitiesContainer');
    if (!charitiesContainer) return;

    // Ensure charities is an array
    if (!Array.isArray(charities)) {
        console.error('Charities is not an array:', charities);
        charities = [];
    }

    if (charities.length === 0) {
        charitiesContainer.innerHTML = `
            <div class="no-data">
                <p>No approved charities available at the moment.</p>
            </div>
        `;
        return;
    }

    charitiesContainer.innerHTML = charities.map(charity => `
        <div class="charity-card">
            <div class="charity-header">
                <h3>${charity.orgName || 'Unknown Charity'}</h3>
                <span class="charity-category">${charity.category || 'General'}</span>
            </div>
            <div class="charity-content">
                <p class="charity-mission">${charity.mission || 'No mission statement available.'}</p>
                <p class="charity-location">📍 ${charity.location || 'Location not specified'}</p>
                ${charity.goalAmount ? `<p class="charity-goal">🎯 Goal: ₹${parseFloat(charity.goalAmount).toLocaleString()}</p>` : ''}
                ${charity.totalRaised ? `<p class="charity-raised">💰 Raised: ₹${parseFloat(charity.totalRaised).toLocaleString()}</p>` : ''}
                ${charity.donationCount ? `<p class="charity-donations">👥 ${charity.donationCount} donations</p>` : ''}
            </div>
            <div class="charity-actions">
                <button class="btn btn-primary" onclick="openDonationModal('${charity.id}', '${charity.orgName}')">
                    Donate Now
                </button>
            </div>
        </div>
    `).join('');
}

// Open donation modal
function openDonationModal(charityId, charityName) {
    const modal = document.getElementById('donationModal');
    const charityNameElement = document.getElementById('modalCharityName');
    const charityIdInput = document.getElementById('donationCharityId');
    
    if (modal && charityNameElement && charityIdInput) {
        charityNameElement.textContent = charityName;
        charityIdInput.value = charityId;
        modal.style.display = 'block';
        
        // Reset form
        document.getElementById('donationForm').reset();
    }
}

// Close donation modal
function closeDonationModal() {
    const modal = document.getElementById('donationModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Handle donation form submission
document.addEventListener('DOMContentLoaded', () => {
    const donationForm = document.getElementById('donationForm');
    if (donationForm) {
        donationForm.addEventListener('submit', handleDonationSubmit);
    }

    // Close modal when clicking outside
    window.addEventListener('click', (event) => {
        const modal = document.getElementById('donationModal');
        if (event.target === modal) {
            closeDonationModal();
        }
    });
});

// Handle donation form submission with Cashfree SDK
async function handleDonationSubmit(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const charityId = formData.get('charityId');
    const amount = parseFloat(formData.get('amount'));
    const message = formData.get('message');

    // Validate input
    if (!charityId || !amount || amount <= 0) {
        showAlert('Please enter a valid donation amount', 'error');
        return;
    }

    if (amount < 1) {
        showAlert('Minimum donation amount is ₹1', 'error');
        return;
    }

    try {
        // Show loading state
        const submitButton = event.target.querySelector('button[type="submit"]');
        const originalText = submitButton.textContent;
        submitButton.textContent = 'Creating Order...';
        submitButton.disabled = true;

        // Create payment order
        const orderResponse = await axios.post('/api/donations/create-order', {
            charityId,
            amount
        });

        if (orderResponse.data.success) {
            const { paymentSessionId, charity } = orderResponse.data;
            
            // Close the modal
            closeDonationModal();
            
            // Show redirect message
            showAlert(`Redirecting to payment page for ${charity.name}...`, 'info');
            
            // Initialize Cashfree payment with SDK
            setTimeout(() => {
                initiateCashfreePayment(paymentSessionId);
            }, 1500);
            
        } else {
            throw new Error(orderResponse.data.error || 'Order creation failed');
        }

    } catch (error) {
        console.error('Donation error:', error);
        showAlert(
            error.response?.data?.error || 'Failed to create payment order. Please try again.',
            'error'
        );
    } finally {
        // Reset button state
        const submitButton = event.target.querySelector('button[type="submit"]');
        if (submitButton) {
            submitButton.textContent = 'Proceed to Payment';
            submitButton.disabled = false;
        }
    }
}

// Initiate Cashfree payment using SDK
function initiateCashfreePayment(paymentSessionId) {
    try {
        console.log('🚀 Initiating Cashfree payment with session:', paymentSessionId);
        
        // Check if Cashfree SDK is loaded
        if (typeof Cashfree === 'undefined') {
            console.error('Cashfree SDK not loaded');
            showAlert('Payment system not available. Please try again later.', 'error');
            return;
        }

        // Initialize Cashfree (exactly like expense tracker)
        const cashfree = Cashfree({
            mode: "sandbox" // Change to "production" for live
        });

        // Payment options (exactly like expense tracker)
        const checkoutOptions = {
            paymentSessionId: paymentSessionId,
            redirectTarget: "_self" // Redirect in same window
        };

        console.log('💳 Opening Cashfree checkout...');

        // Open Cashfree checkout (exactly like expense tracker)
        cashfree.checkout(checkoutOptions);

    } catch (error) {
        console.error('Payment initiation error:', error);
        showAlert('Payment system error. Please try again later.', 'error');
    }
}

// Load user's donations
async function loadDonations() {
    try {
        const response = await axios.get('/api/donations/me');
        donations = response.data.donations || [];
        displayDonations();
        updateDonationStats();
    } catch (error) {
        console.error('Error loading donations:', error);
        showAlert('Failed to load donation history', 'error');
    }
}

// Display donations in the UI
function displayDonations() {
    const donationsContainer = document.getElementById('donationsContainer');
    if (!donationsContainer) return;

    if (donations.length === 0) {
        donationsContainer.innerHTML = `
            <div class="no-data">
                <p>You haven't made any donations yet.</p>
                <p>Browse charities above to make your first donation!</p>
            </div>
        `;
        return;
    }

    donationsContainer.innerHTML = donations.map(donation => `
        <div class="donation-card">
            <div class="donation-header">
                <h4>${donation.charity.name}</h4>
                <span class="donation-amount">₹${parseFloat(donation.amount).toFixed(2)}</span>
            </div>
            <div class="donation-details">
                <p class="donation-date">📅 ${new Date(donation.createdAt).toLocaleDateString()}</p>
                <p class="donation-status status-${donation.status}">
                    ${donation.status === 'completed' ? '✅ Completed' : 
                      donation.status === 'pending' ? '⏳ Pending' : 
                      '❌ Failed'}
                </p>
                ${donation.message && !donation.message.includes('CF Order:') ? 
                    `<p class="donation-message">"${donation.message}"</p>` : ''}
            </div>
        </div>
    `).join('');
}

// Update donation statistics
function updateDonationStats() {
    const completedDonations = donations.filter(d => d.status === 'completed');
    const totalDonations = completedDonations.length;
    const totalAmount = completedDonations.reduce((sum, donation) => sum + parseFloat(donation.amount), 0);
    
    // Update stats in UI
    const totalDonationsElement = document.getElementById('totalDonations');
    const totalAmountElement = document.getElementById('totalAmount');
    
    if (totalDonationsElement) {
        totalDonationsElement.textContent = totalDonations;
    }
    
    if (totalAmountElement) {
        totalAmountElement.textContent = `₹${totalAmount.toFixed(2)}`;
    }
}

// Filter charities by category
function filterCharities(category = '') {
    // Ensure charities is an array
    if (!Array.isArray(charities)) {
        console.error('Charities is not an array for filtering:', charities);
        displayFilteredCharities([], category ? `in "${category}" category` : '');
        return;
    }

    const filteredCharities = category ? 
        charities.filter(charity => charity.category === category) : 
        charities;
    
    displayFilteredCharities(filteredCharities, category ? `in "${category}" category` : '');
}

// Search charities
function searchCharities(searchTerm = '') {
    // Ensure charities is an array
    if (!Array.isArray(charities)) {
        console.error('Charities is not an array for searching:', charities);
        displayFilteredCharities([], searchTerm ? `for "${searchTerm}"` : '');
        return;
    }

    const filteredCharities = searchTerm ? 
        charities.filter(charity => 
            (charity.orgName && charity.orgName.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (charity.mission && charity.mission.toLowerCase().includes(searchTerm.toLowerCase()))
        ) : 
        charities;
    
    displayFilteredCharities(filteredCharities, searchTerm ? `for "${searchTerm}"` : '');
}

// Display filtered charities
function displayFilteredCharities(filteredCharities, context = '') {
    const charitiesContainer = document.getElementById('charitiesContainer');
    if (!charitiesContainer) return;

    // Ensure filteredCharities is an array
    if (!Array.isArray(filteredCharities)) {
        console.error('Filtered charities is not an array:', filteredCharities);
        filteredCharities = [];
    }

    if (filteredCharities.length === 0) {
        charitiesContainer.innerHTML = `
            <div class="no-data">
                <p>No charities found ${context}.</p>
            </div>
        `;
        return;
    }

    charitiesContainer.innerHTML = filteredCharities.map(charity => `
        <div class="charity-card">
            <div class="charity-header">
                <h3>${charity.orgName || 'Unknown Charity'}</h3>
                <span class="charity-category">${charity.category || 'General'}</span>
            </div>
            <div class="charity-content">
                <p class="charity-mission">${charity.mission || 'No mission statement available.'}</p>
                <p class="charity-location">📍 ${charity.location || 'Location not specified'}</p>
                ${charity.goalAmount ? `<p class="charity-goal">🎯 Goal: ₹${parseFloat(charity.goalAmount).toLocaleString()}</p>` : ''}
                ${charity.totalRaised ? `<p class="charity-raised">💰 Raised: ₹${parseFloat(charity.totalRaised).toLocaleString()}</p>` : ''}
                ${charity.donationCount ? `<p class="charity-donations">👥 ${charity.donationCount} donations</p>` : ''}
            </div>
            <div class="charity-actions">
                <button class="btn btn-primary" onclick="openDonationModal('${charity.id}', '${charity.orgName || 'Unknown Charity'}')">
                    Donate Now
                </button>
            </div>
        </div>
    `).join('');
}

// Logout function
function logout() {
    localStorage.removeItem('token');
    window.location.href = '/pages/login.html';
}

// Utility function to show alerts
function showAlert(message, type = 'info') {
    // Create alert element if it doesn't exist
    let alertElement = document.getElementById('alert');
    if (!alertElement) {
        alertElement = document.createElement('div');
        alertElement.id = 'alert';
        alertElement.className = 'alert';
        document.body.insertBefore(alertElement, document.body.firstChild);
    }

    alertElement.textContent = message;
    alertElement.className = `alert alert-${type}`;
    alertElement.style.display = 'block';

    // Auto-hide after different durations based on type
    const duration = type === 'success' ? 7000 : type === 'error' ? 10000 : 5000;
    setTimeout(() => {
        alertElement.style.display = 'none';
    }, duration);
}
