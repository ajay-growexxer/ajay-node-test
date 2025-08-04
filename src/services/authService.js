const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { JWT_CONFIG } = require('../utils/constants');
const { Validators } = require('../utils/validators');
const logger = require('../config/logger');

class AuthService {
  /**
   * User registration
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @returns {Object} Registration result
   */
  async signUp(req, res) {
    // Validate input
    const validator = new Validators(req, res);
    validator.validateRegistration();

    const { name, email, password, role } = req.body;

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      role
    });

    // Generate JWT token
    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role
      },
      JWT_CONFIG.SECRET,
      { expiresIn: JWT_CONFIG.EXPIRES_IN }
    );

    return {
      user,
      token
    };
  }

  /**
   * User login
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @returns {Object} Login result
   */
  async signIn(req, res) {
    // Validate input
    const validator = new Validators(req, res);
    await validator.validateLogin();

    const { email, password } = req.body;

    // Find user by email
    const user = await User.findByEmail(email);
    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Verify password
    const isPasswordValid = await User.verifyPassword(password, user.password);
    if (!isPasswordValid) {
      throw new Error('Invalid credentials');
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role
      },
      JWT_CONFIG.SECRET,
      { expiresIn: JWT_CONFIG.EXPIRES_IN }
    );

    return {
      user: User.sanitizeUser(user),
      token
    };
  }

  /**
   * User logout
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @returns {Object} Logout result
   */
  async signOut(req, _res) {
    return { message: 'Logout successful' };
  }

}

module.exports = AuthService;
