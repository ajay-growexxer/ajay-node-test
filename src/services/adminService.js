const User = require('../models/User');
const Validators = require('../utils/validators');

class AdminService {
  /**
   * Get all users with pagination and search (Admin only)
   * @param {Object} req
   * @param {Object} res
   */
  async getAllUsers(req, res) {
    const validators = new Validators(req, res);
    validators.validateAdminGetUsers();

    const { page = 1, limit = 10, search = '' } = req.query;
    const skip = (page - 1) * limit;

    let users = User.getAllUsers();

    if (search) {
      const searchLower = search.toLowerCase();
      users = users.filter(user =>
        user.name.toLowerCase().includes(searchLower) ||
        user.email.toLowerCase().includes(searchLower)
      );
    }

    const totalUsers = users.length;
    const paginatedUsers = users.slice(skip, skip + parseInt(limit));

    const sanitizedUsers = paginatedUsers.map(user => ({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    }));

    return {
      users: sanitizedUsers,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalUsers / limit),
        totalUsers,
        usersPerPage: parseInt(limit)
      }
    };
  }
}

module.exports = AdminService;
