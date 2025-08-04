const UserService = require('../services/userService');
const ResponseHandler = require('../utils/responseHandler');

const logger = require('../config/logger');

class UserController {
  /**
   * Get all users with pagination
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getAllUsers(req, res) {
    try {
      const data = await new UserService().getAllUsers(req, res);
      ResponseHandler.sendResponse(null, data, res, 'Users retrieved successfully');
    } catch (error) {
      logger.error(error);
      ResponseHandler.sendResponse(error, null, res, 'Failed to retrieve users');
    }
  }

  /**
   * Get current user profile
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getProfile(req, res) {
    try {
      const data = await new UserService().getProfile(req, res);
      ResponseHandler.sendResponse(null, data, res, 'Profile retrieved successfully');
    } catch (error) {
      logger.error(error);
      ResponseHandler.sendResponse(error, null, res, 'Failed to retrieve profile');
    }
  }

  /**
   * Update current user profile
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async updateProfile(req, res) {
    try {
      const data = await new UserService().updateProfile(req, res);
      ResponseHandler.sendResponse(null, data, res, 'Profile updated successfully');
    } catch (error) {
      logger.error(error);
      ResponseHandler.sendResponse(error, null, res, 'Failed to update profile');
    }
  }

}

module.exports = new UserController();
