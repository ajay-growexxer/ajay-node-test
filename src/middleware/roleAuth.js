const jwt = require('jsonwebtoken');
const { JWT_CONFIG, USER_ROLES, ERROR_CODES, HTTP_STATUS } = require('../utils/constants');

/**
 * Unauthorized response helper
 * @param {Object} res
 * @param {string} message
 */
const unauthorised = (res, message = 'Unauthorized') => {
  return res.status(HTTP_STATUS.UNAUTHORIZED).json({
    success: false,
    error: {
      message,
      code: ERROR_CODES.AUTHENTICATION_ERROR,
      statusCode: HTTP_STATUS.UNAUTHORIZED
    }
  });
};

/**
 * Admin authentication function
 * @param {Object} req
 * @param {Object} _res
 * @returns {Promise}
 */
const adminAuth = async (req, _res) => {
  return new Promise((resolve, reject) => {
    try {
      const authHeader = req.headers.authorization;

      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        reject(new Error('Access token required'));
        return;
      }

      const token = authHeader.substring(7);

      if (!token) {
        reject(new Error('Access token required'));
        return;
      }

      const decoded = jwt.verify(token, JWT_CONFIG.SECRET);

      if (decoded.role !== USER_ROLES.ADMIN) {
        reject(new Error('Admin access required'));
        return;
      }

      req.user = {
        id: decoded.id,
        email: decoded.email,
        role: decoded.role
      };

      resolve();
    } catch (error) {

      if (error.name === 'TokenExpiredError') {
        reject(new Error('Token expired'));
        return;
      }

      if (error.name === 'JsonWebTokenError') {
        reject(new Error('Invalid token'));
        return;
      }

      reject(error);
    }
  });
};

/**
 * User authentication function
 * @param {Object} req
 * @param {Object} _res
 * @returns {Promise}
 */
const userAuth = async (req, _res) => {
  return new Promise((resolve, reject) => {
    try {
      const authHeader = req.headers.authorization;

      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        reject(new Error('Access token required'));
        return;
      }

      const token = authHeader.substring(7);

      if (!token) {
        reject(new Error('Access token required'));
        return;
      }

      const decoded = jwt.verify(token, JWT_CONFIG.SECRET);
      if (decoded.role !== USER_ROLES.USER) {
        reject(new Error('Invalid user role'));
        return;
      }

      req.user = {
        id: decoded.id,
        email: decoded.email,
        role: decoded.role
      };
      resolve();
    } catch (error) {
      reject(error);
    }
  });
};

module.exports = {
  admin(req, res, next) {
    adminAuth(req, res).then(() => {
      next();
    }).catch(async (error) => {
      unauthorised(res, error.message);
    });
  },

  user(req, res, next) {
    userAuth(req, res).then(() => {
      next();
    }).catch(async (error) => {
      unauthorised(res, error.message);
    });
  }
};
