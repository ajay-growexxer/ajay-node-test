const fs = require('fs').promises;
const path = require('path');
const bcrypt = require('bcryptjs');
const { generateRandomString } = require('../utils/helpers');
const { USER_ROLES } = require('../utils/constants');

const USER_DATA_FILE = path.join(__dirname, '../../data/user.json');

class User {
  constructor(data) {
    this.id = data.id;
    this.name = data.name;
    this.email = data.email;
    this.password = data.password;
    this.role = data.role || USER_ROLES.USER;
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();
  }

  /**
   * Read users from file
   * @returns {Array} Array of users
   */
  static async readUsersFromFile() {
    try {
      const data = await fs.readFile(USER_DATA_FILE, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      if (error.code === 'ENOENT') {
        return [];
      }
      throw error;
    }
  }

  /**
   * Write users to file
   * @param {Array} users - Array of users
   */
  static async writeUsersToFile(users) {
    const dataDir = path.dirname(USER_DATA_FILE);
    try {
      await fs.access(dataDir);
    } catch (error) {
      await fs.mkdir(dataDir, { recursive: true });
    }

    await fs.writeFile(USER_DATA_FILE, JSON.stringify(users, null, 2), 'utf8');
  }

  /**
   * Find all users with pagination
   * @param {Object} options - Query options
   * @returns {Object} Users and pagination info
   */
  static async findAll(options = {}) {
    const { page = 1, limit = 10, search = '' } = options;
    const skip = (page - 1) * limit;

    const users = await this.readUsersFromFile();
    let filteredUsers = users;

    if (search) {
      filteredUsers = users.filter(user =>
        user.name.toLowerCase().includes(search.toLowerCase()) ||
        user.email.toLowerCase().includes(search.toLowerCase())
      );
    }

    const total = filteredUsers.length;
    const paginatedUsers = filteredUsers.slice(skip, skip + limit);

    return {
      users: paginatedUsers.map(user => this.sanitizeUser(user)),
      total,
      page,
      limit
    };
  }

  /**
   * Find user by ID
   * @param {string} id - User ID
   * @returns {Object|null} User object or null
   */
  static async findById(id) {
    const users = await this.readUsersFromFile();
    const user = users.find(u => u.id === id);
    return user ? this.sanitizeUser(user) : null;
  }

  /**
   * Find user by email
   * @param {string} email - User email
   * @returns {Object|null} User object or null
   */
  static async findByEmail(email) {
    const users = await this.readUsersFromFile();
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    return user || null;
  }

  /**
   * Create new user
   * @param {Object} userData - User data
   * @returns {Object} Created user
   */
  static async create(userData) {
    const existingUser = await this.findByEmail(userData.email);
    if (existingUser) {
      throw new Error('Email already exists');
    }

    const saltRounds = parseInt(process.env.BCRYPT_ROUNDS) || 12;
    const hashedPassword = await bcrypt.hash(userData.password, saltRounds);

    const newUser = {
      id: generateRandomString(8),
      name: userData.name,
      email: userData.email.toLowerCase(),
      password: hashedPassword,
      role: userData.role || USER_ROLES.USER,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const users = await this.readUsersFromFile();
    users.push(newUser);
    await this.writeUsersToFile(users);

    return this.sanitizeUser(newUser);
  }

  /**
   * Update user
   * @param {string} id - User ID
   * @param {Object} updateData - Update data
   * @returns {Object|null} Updated user or null
   */
  static async update(id, updateData) {
    const users = await this.readUsersFromFile();
    const userIndex = users.findIndex(u => u.id === id);
    if (userIndex === -1) {
      return null;
    }

    if (updateData.email && updateData.email !== users[userIndex].email) {
      const existingUser = await this.findByEmail(updateData.email);
      if (existingUser) {
        throw new Error('Email already exists');
      }
    }

    if (updateData.password) {
      const saltRounds = parseInt(process.env.BCRYPT_ROUNDS) || 12;
      updateData.password = await bcrypt.hash(updateData.password, saltRounds);
    }

    users[userIndex] = {
      ...users[userIndex],
      ...updateData,
      email: updateData.email ? updateData.email.toLowerCase() : users[userIndex].email,
      updatedAt: new Date()
    };

    await this.writeUsersToFile(users);
    return this.sanitizeUser(users[userIndex]);
  }

  /**
   * Delete user
   * @param {string} id - User ID
   * @returns {boolean} Success status
   */
  static async delete(id) {
    const users = await this.readUsersFromFile();
    const userIndex = users.findIndex(u => u.id === id);
    if (userIndex === -1) {
      return false;
    }

    users.splice(userIndex, 1);
    await this.writeUsersToFile(users);
    return true;
  }

  /**
   * Verify password
   * @param {string} password - Plain text password
   * @param {string} hashedPassword - Hashed password
   * @returns {boolean} Password match
   */
  static async verifyPassword(password, hashedPassword) {
    return await bcrypt.compare(password, hashedPassword);
  }

  /**
   * Sanitize user object (remove password)
   * @param {Object} user - User object
   * @returns {Object} Sanitized user
   */
  static sanitizeUser(user) {
    // eslint-disable-next-line no-unused-vars
    const { password, ...sanitizedUser } = user;
    return sanitizedUser;
  }

  /**
   * Get user count
   * @returns {number} Total user count
   */
  static async count() {
    const users = await this.readUsersFromFile();
    return users.length;
  }

  /**
   * Get all users (for admin service)
   * @returns {Array} Array of all users
   */
  static async getAllUsers() {
    return await this.readUsersFromFile();
  }
}

module.exports = User;
