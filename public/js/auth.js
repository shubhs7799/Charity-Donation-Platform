// Authentication and frontend logic using Axios

// Configure axios defaults (no baseURL to avoid double /api/)
axios.defaults.headers.common['Content-Type'] = 'application/json';

// Axios interceptors for token management
axios.interceptors.request.use(
    (config) => {
        const token = getToken();
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor for error handling
axios.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        if (error.response?.status === 401) {
            // Token expired or invalid
            removeToken();
            if (window.location.pathname !== '/pages/login.html') {
                window.location.href = '/pages/login.html';
            }
        }
        return Promise.reject(error);
    }
);

// Utility functions
function showAlert(message, type = 'error') {
    const alertDiv = document.getElementById('alert');
    if (alertDiv) {
        alertDiv.textContent = message;
        alertDiv.className = `alert ${type}`;
        alertDiv.classList.remove('hidden');
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            alertDiv.classList.add('hidden');
        }, 5000);
    }
}

function getToken() {
    return localStorage.getItem('authToken');
}

function setToken(token) {
    localStorage.setItem('authToken', token);
}

function removeToken() {
    localStorage.removeItem('authToken');
}

function redirectByRole(role) {
    switch (role) {
        case 'admin':
            window.location.href = '/pages/admin.html';
            break;
        case 'charity':
            window.location.href = '/pages/charity.html';
            break;
        case 'user':
            window.location.href = '/pages/donor.html';
            break;
        default:
            window.location.href = '/pages/login.html';
    }
}

// Authentication functions using Axios
async function login(email, password) {
    try {
        const response = await axios.post('/api/auth/login', {
            email,
            password
        });
        
        const { token, user } = response.data;
        
        setToken(token);
        showAlert('Login successful!', 'success');
        
        // Redirect based on role
        setTimeout(() => {
            redirectByRole(user.role);
        }, 1000);
        
        return response.data;
    } catch (error) {
        const message = error.response?.data?.error || 'Login failed';
        showAlert(message);
        throw error;
    }
}

async function signup(userData) {
    try {
        const response = await axios.post('/api/auth/signup', userData);
        
        const { token, user } = response.data;
        
        setToken(token);
        showAlert('Signup successful!', 'success');
        
        // Redirect based on role
        setTimeout(() => {
            redirectByRole(user.role);
        }, 1000);
        
        return response.data;
    } catch (error) {
        const message = error.response?.data?.error || 'Signup failed';
        showAlert(message);
        throw error;
    }
}

async function getCurrentUser() {
    try {
        const response = await axios.get('/api/auth/me');
        return response.data.user;
    } catch (error) {
        return null;
    }
}

function logout() {
    removeToken();
    showAlert('Logged out successfully', 'success');
    setTimeout(() => {
        window.location.href = '/pages/login.html';
    }, 1000);
}

// Authentication check
async function checkAuth(requiredRole = null) {
    const token = getToken();
    
    if (!token) {
        window.location.href = '/pages/login.html';
        return false;
    }
    
    try {
        const user = await getCurrentUser();
        
        if (!user) {
            removeToken();
            window.location.href = '/pages/login.html';
            return false;
        }
        
        // Check role if specified
        if (requiredRole && user.role !== requiredRole) {
            showAlert('Access denied. Insufficient permissions.');
            setTimeout(() => {
                redirectByRole(user.role);
            }, 2000);
            return false;
        }
        
        return user;
    } catch (error) {
        removeToken();
        window.location.href = '/pages/login.html';
        return false;
    }
}

// Load user info for dashboard
async function loadUserInfo() {
    try {
        const user = await getCurrentUser();
        if (user) {
            const userNameElement = document.getElementById('userName');
            if (userNameElement) {
                userNameElement.textContent = user.name;
            }
        }
    } catch (error) {
        // Silent error handling
    }
}

// API helper functions for v2 features
const api = {
    // Admin endpoints
    admin: {
        getCharities: () => axios.get('/api/admin/charities'),
        approveCharity: (id) => axios.patch(`/api/admin/charities/${id}/approve`),
        rejectCharity: (id) => axios.patch(`/api/admin/charities/${id}/reject`),
        getUsers: () => axios.get('/api/admin/users'),
        deleteUser: (id) => axios.delete(`/api/admin/users/${id}`),
        deleteCharity: (id) => axios.delete(`/api/admin/charities/${id}`)
    },
    
    // Charity endpoints
    charity: {
        getProfile: () => axios.get('/api/charities/me'),
        updateProfile: (data) => axios.put('/api/charities/me', data),
        getDonations: () => axios.get('/api/charities/me/donations'),
        updateImpact: (report) => axios.put('/api/charities/me/impact', { impactReport: report })
    },
    
    // Public charity endpoints
    charities: {
        getAll: (params = {}) => axios.get('/api/charities', { params }),
        getById: (id) => axios.get(`/api/charities/${id}`),
        getImpact: (id) => axios.get(`/api/charities/${id}/impact`)
    },
    
    // Donation endpoints
    donations: {
        create: (data) => axios.post('/api/donations', data),
        getMy: () => axios.get('/api/donations/me'),
        getReceipt: (id) => axios.get(`/api/receipts/${id}`)
    }
};

// Form handlers
document.addEventListener('DOMContentLoaded', function() {
    // Login form handler
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            
            try {
                await login(email, password);
            } catch (error) {
                // Error already shown in login function
            }
        });
    }
    
    // Signup form handler
    const signupForm = document.getElementById('signupForm');
    if (signupForm) {
        // Show/hide charity fields based on role selection
        const roleSelect = document.getElementById('role');
        const charityFields = document.getElementById('charityFields');
        
        if (roleSelect && charityFields) {
            roleSelect.addEventListener('change', function() {
                if (this.value === 'charity') {
                    charityFields.classList.remove('hidden');
                    // Make orgName required for charity
                    document.getElementById('orgName').required = true;
                } else {
                    charityFields.classList.add('hidden');
                    // Remove required attribute
                    document.getElementById('orgName').required = false;
                }
            });
        }
        
        signupForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const formData = new FormData(this);
            const userData = {};
            
            // Get basic fields
            userData.name = formData.get('name');
            userData.email = formData.get('email');
            userData.password = formData.get('password');
            userData.role = formData.get('role');
            userData.phone = formData.get('phone');
            userData.address = formData.get('address');
            
            // Get charity fields if role is charity
            if (userData.role === 'charity') {
                userData.orgName = formData.get('orgName');
                userData.mission = formData.get('mission');
                userData.location = formData.get('location');
                
                // Validate and process goalAmount
                const goalAmountValue = formData.get('goalAmount');
                if (goalAmountValue && goalAmountValue.trim() !== '') {
                    const goalAmount = parseFloat(goalAmountValue);
                    if (isNaN(goalAmount) || goalAmount < 0) {
                        showAlert('Goal amount must be a positive number');
                        return;
                    }
                    if (goalAmount > 999999999999.99) {
                        showAlert('Goal amount cannot exceed $999,999,999,999.99');
                        return;
                    }
                    userData.goalAmount = goalAmount;
                } else {
                    userData.goalAmount = null;
                }
            }
            
            try {
                await signup(userData);
            } catch (error) {
                // Error already shown in signup function
            }
        });
    }
});

// Global functions for inline event handlers
window.logout = logout;
window.checkAuth = checkAuth;
window.loadUserInfo = loadUserInfo;
window.api = api;
