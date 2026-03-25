const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../users/user.model');
const Role = require('../roles/role.model');

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Find user by email
    const user = await User.findOne({ 
      where: { email },
      include: [{ model: Role, as: 'role', attributes: ['name'] }]
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
        data: null
      });
    }

    // 2. Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
        data: null
      });
    }

    // 3. Check status
    if (user.status !== 'active') {
      return res.status(403).json({
        success: false,
        message: `Your account is ${user.status}. Please contact the administrator.`,
        data: null
      });
    }

    // 4. Generate JWT
    const token = jwt.sign(
      { 
        id: user.id, 
        role: user.role ? user.role.name : 'unknown' 
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE }
    );

    // 5. Respond
    res.json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role ? user.role.name : 'unknown'
        }
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      data: null
    });
  }
};

const logout = async (req, res) => {
  // logout functionality usually handled client side by removing the token
  // but we can provide a standard success response
  res.json({
    success: true,
    message: 'Logged out successfully',
    data: null
  });
};

module.exports = {
  login,
  logout
};
