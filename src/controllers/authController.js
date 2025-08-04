const AuthService = require('../services/authService');
const ResponseHandler = require('../utils/responseHandler');

const logger = require('../config/logger');

class AuthController {
  /**
   * User registration
   * @param {Object} req
   * @param {Object} res
   */
  async signUp(req, res) {
    try {
      const data = await new AuthService().signUp(req, res);
      ResponseHandler.sendResponse(null, data, res, 'User registered successfully', 201);
    } catch (error) {
      logger.error(error);
      ResponseHandler.sendResponse(error, null, res, 'Registration failed');
    }
  }

  /**
   * User login
   * @param {Object} req
   * @param {Object} res
   */
  async signIn(req, res) {
    try {
      const data = await new AuthService().signIn(req, res);
      ResponseHandler.sendResponse(null, data, res, 'Login successful');
    } catch (error) {
      logger.error(error);
      ResponseHandler.sendResponse(error, null, res, 'Login failed');
    }
  }

  /**
   * User logout
   * @param {Object} req
   * @param {Object} res
   */
  async signOut(req, res) {
    try {
      const data = await new AuthService().signOut(req, res);
      ResponseHandler.sendResponse(null, data, res, 'Logout successful');
    } catch (error) {
      logger.error(error);
      ResponseHandler.sendResponse(error, null, res, 'Logout failed');
    }
  }

}

module.exports = new AuthController();
