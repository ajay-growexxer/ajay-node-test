const { validationResult } = require('express-validator');

class Validators {
  constructor(req, res) {
    this.req = req;
    this.res = res;
  }

  /**
   * @desc Handle validation errors
   */
  handleValidationErrors() {
    const errors = validationResult(this.req);
    if (!errors.isEmpty()) {
      return this.res.status(400).json({
        success: false,
        error: {
          message: 'Validation failed',
          code: 'VALIDATION_ERROR',
          statusCode: 400,
          details: errors.array()
        }
      });
    }
    return true;
  }

  /**
   * @desc Validate name
   */
  validateName(name) {
    if (!name) {
      throw new Error('Name is required');
    }
    if (name.length < 2 || name.length > 50) {
      throw new Error('Name must be between 2 and 50 characters');
    }
  }

  /**
   * @desc Validate email
   */
  validateEmail(email) {
    if (!email) {
      throw new Error('Email is required');
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new Error('Please provide a valid email address');
    }
  }

  /**
   * @desc Validate password
   */
  validatePassword(password) {
    if (!password) {
      throw new Error('Password is required');
    }
    if (password.length < 8) {
      throw new Error('Password must be at least 8 characters long');
    }
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/;
    if (!passwordRegex.test(password)) {
      throw new Error('Password must contain at least one uppercase letter, one lowercase letter, and one number');
    }
  }

  /**
   * @desc Validate role
   */
  validateRole(role) {
    if (role && !['user', 'admin'].includes(role)) {
      throw new Error('Role must be either "user" or "admin"');
    }
  }

  /**
   * @desc Validate page number
   */
  validatePage(page) {
    if (page && (isNaN(page) || parseInt(page) < 1)) {
      throw new Error('Page must be a positive integer');
    }
  }

  /**
   * @desc Validate limit
   */
  validateLimit(limit) {
    if (limit && (isNaN(limit) || parseInt(limit) < 1 || parseInt(limit) > 100)) {
      throw new Error('Limit must be between 1 and 100');
    }
  }

  /**
   * @desc Validate search term
   */
  validateSearch(search) {
    if (search && search.length > 100) {
      throw new Error('Search term must be less than 100 characters');
    }
  }

  /**
   * @desc Validate registration data
   */
  validateRegistration() {
    const { name, email, password, role } = this.req.body;

    this.validateName(name);
    this.validateEmail(email);
    this.validatePassword(password);
    this.validateRole(role);
  }

  /**
   * @desc Validate login data
   */
  validateLogin() {
    const { email, password } = this.req.body;

    this.validateEmail(email);
    if (!password) {
      throw new Error('Password is required');
    }
  }

  /**
   * @desc Validate user update data
   */
  validateUserUpdate() {
    const { name, password } = this.req.body;

    if (name) this.validateName(name);
    if (password) this.validatePassword(password);
  }

  /**
   * @desc Validate admin get users
   */
  validateAdminGetUsers() {
    const { page, limit, search } = this.req.query;

    this.validatePage(page);
    this.validateLimit(limit);
    this.validateSearch(search);
  }
}

module.exports = { Validators };
