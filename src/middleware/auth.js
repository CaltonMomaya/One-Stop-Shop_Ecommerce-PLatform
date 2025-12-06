'EOF'
// Simple API key authentication middleware
const authenticate = (req, res, next) => {
  const apiKey = req.headers['x-api-key'];
  
  // In production, validate against stored API keys
  // For development, we can skip or use a simple key
  if (process.env.NODE_ENV === 'production') {
    if (!apiKey || apiKey !== process.env.API_KEY) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: Invalid API key'
      });
    }
  }
  
  next();
};

// Validate request data middleware
const validateOrderData = (req, res, next) => {
  const { customer, products, total } = req.body;
  
  if (!customer || !products || !total) {
    return res.status(400).json({
      success: false,
      message: 'Missing required fields: customer, products, total'
    });
  }
  
  if (!customer.phone || !customer.email) {
    return res.status(400).json({
      success: false,
      message: 'Customer phone and email are required'
    });
  }
  
  if (products.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Order must contain at least one product'
    });
  }
  
  next();
};

// Rate limiting middleware (basic)
const rateLimit = (windowMs = 15 * 60 * 1000, maxRequests = 100) => {
  const requests = new Map();
  
  return (req, res, next) => {
    const ip = req.ip;
    const now = Date.now();
    
    if (!requests.has(ip)) {
      requests.set(ip, { count: 1, startTime: now });
    } else {
      const windowStart = requests.get(ip).startTime;
      
      if (now - windowStart > windowMs) {
        // Reset window
        requests.set(ip, { count: 1, startTime: now });
      } else {
        const count = requests.get(ip).count + 1;
        requests.set(ip, { ...requests.get(ip), count });
        
        if (count > maxRequests) {
          return res.status(429).json({
            success: false,
            message: 'Too many requests. Please try again later.'
          });
        }
      }
    }
    
    next();
  };
};

module.exports = {
  authenticate,
  validateOrderData,
  rateLimit
};
EOF