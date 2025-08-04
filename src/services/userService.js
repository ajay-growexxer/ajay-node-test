const User = require('../models/User');
const { generatePaginationMeta } = require('../utils/helpers');
const { Validators } = require('../utils/validators');
const logger = require('../config/logger');

class UserService {
  /**
   * Get all users with pagination
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @returns {Object} Users and pagination info
   */
  async getAllUsers(req, res) {
    // Validate input
    const validator = new Validators(req, res);
    validator.validateAdminGetUsers();

    const { page = 1, limit = 10, search = '' } = req.query;

    const result = await User.findAll({
      page: parseInt(page),
      limit: parseInt(limit),
      search
    });

    const paginationMeta = generatePaginationMeta(
      result.page,
      result.limit,
      result.total
    );

    return {
      users: result.users,
      pagination: paginationMeta
    };
  }

  /**
   * Get current user profile
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @returns {Object} User data
   */
  async getProfile(req, _res) {
    const userId = req.user.id;

    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }
    return user;
  }

  /**
   * Update current user profile
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @returns {Object} Updated user data
   */
  async updateProfile(req, res) {
    const validator = new Validators(req, res);
    validator.validateUserUpdate();

    const userId = req.user.id;
    const { name, password } = req.body;

    const existingUser = await User.findById(userId);
    if (!existingUser) {
      throw new Error('User not found');
    }

    const updateData = {};
    if (name) updateData.name = name;
    if (password) updateData.password = password;

    const updatedUser = await User.update(userId, updateData);
    return updatedUser;
  }

}

module.exports = UserService;
