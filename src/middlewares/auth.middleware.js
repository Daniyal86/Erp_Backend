const jwt = require('jsonwebtoken');
const User = require('../modules/users/user.model');
const Role = require('../modules/roles/role.model');

const authMiddleware = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized: No token provided. Expected: Bearer <token>',
      data: null
    });
  }

  try {
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (jwtErr) {
      return res.status(401).json({
        success: false,
        message: `Unauthorized: Token validation failed - ${jwtErr.message}`,
        data: null
      });
    }
    
    // Fetch user with its role
    let user;
    try {
      user = await User.findByPk(decoded.id, {
        include: [{ 
          model: Role, 
          as: 'role',
          attributes: ['name']
        }]
      });
    } catch (dbErr) {
      console.error('Auth Middleware - Database Error:', dbErr);
      return res.status(500).json({
        success: false,
        message: 'Internal Server Error: Database connection issue',
        data: null
      });
    }

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: User no longer exists',
        data: null
      });
    }

    if (user.status !== 'active') {
      return res.status(403).json({
        success: false,
        message: `Unauthorized: Account is ${user.status}`,
        data: null
      });
    }

    // Defensive check for role association
    if (!user.role) {
      console.error(`Auth Middleware - Missing role for user ID: ${user.id}`);
      return res.status(403).json({
        success: false,
        message: 'Forbidden: User has no assigned role',
        data: null
      });
    }

    // Attach user to request object
    req.user = {
      id: user.id,
      email: user.email,
      role: user.role.name
    };

    next();
  } catch (error) {
    console.error('Auth middleware unexpected error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error in authentication',
      data: null
    });
  }
};

module.exports = authMiddleware;
