const AdminService = require('../services/adminService');
const ResponseHandler = require('../utils/responseHandler');

const logger = require('../config/logger');

class AdminController {
  /**
   * Get all users with pagination and search (Admin only)
   * @param {Object} req
   * @param {Object} res
   */
  async getAllUsers(req, res) {
    try {
      const data = await new AdminService().getAllUsers(req, res);
      ResponseHandler.sendResponse(null, data, res, 'Users retrieved successfully');
    } catch (error) {
      logger.error(error);
      ResponseHandler.sendResponse(error, null, res, 'Failed to retrieve users');
    }
  }
}

module.exports = new AdminController();
