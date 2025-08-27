const validateSignup = (req, res, next) => {
  const { name, email, password, role, phone, address } = req.body;

  // Check if request body exists
  if (!req.body || Object.keys(req.body).length === 0) {
    return res.status(400).json({ error: 'Request body is required' });
  }

  // Validate required fields
  if (!name || !email || !password || !role) {
    return res.status(400).json({ 
      error: 'Name, email, password, and role are required',
      received: {
        name: !!name,
        email: !!email,
        password: !!password,
        role: !!role
      }
    });
  }

  // Validate data types for required fields
  if (typeof name !== 'string' || typeof email !== 'string' || 
      typeof password !== 'string' || typeof role !== 'string') {
    return res.status(400).json({ 
      error: 'Name, email, password, and role must be strings' 
    });
  }

  // Validate optional fields if provided
  if (phone && typeof phone !== 'string') {
    return res.status(400).json({ error: 'Phone must be a string' });
  }
  
  if (address && typeof address !== 'string') {
    return res.status(400).json({ error: 'Address must be a string' });
  }

  // Validate role
  if (!['charity', 'user'].includes(role)) {
    return res.status(400).json({ 
      error: 'Role must be either "charity" or "user"' 
    });
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Invalid email format' });
  }

  // Validate password length
  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters long' });
  }

  // Validate charity-specific fields
  if (role === 'charity') {
    const { orgName } = req.body;
    if (!orgName || typeof orgName !== 'string') {
      return res.status(400).json({ 
        error: 'Organization name is required for charity accounts' 
      });
    }
  }

  next();
};

const validateLogin = (req, res, next) => {
  const { email, password } = req.body;

  // Check if request body exists
  if (!req.body || Object.keys(req.body).length === 0) {
    return res.status(400).json({ error: 'Request body is required' });
  }

  // Validate required fields
  if (!email || !password) {
    return res.status(400).json({ 
      error: 'Email and password are required',
      received: {
        email: !!email,
        password: !!password
      }
    });
  }

  // Validate data types
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ 
      error: 'Email and password must be strings' 
    });
  }

  next();
};

module.exports = {
  validateSignup,
  validateLogin
};
