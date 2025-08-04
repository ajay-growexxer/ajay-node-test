const { HTTP_STATUS } = require('./constants');
class ResponseHandler {

  static errorResponse () {
    return JSON.parse(
      JSON.stringify({
        status: 0,
        data: {},
        message: ''
      })
    );
  }

  static successResponse () {
    return JSON.parse(
      JSON.stringify({
        status: 1,
        data: {},
        message: ''
      })
    );
  }

  /**
     * @param {Object|string} error Error Message
     * @param {Object} data Object to send in response
     * @param {Object} res Response Object
     * @param {string} successMessage success message
     * @param {string} successMessageVars
     */
  static sendResponse(error, data, res, successMessage, statusCode = HTTP_STATUS.OK) {
    let responseObject;

    if (error) {
      responseObject = ResponseHandler.errorResponse();

      let status = HTTP_STATUS.BAD_REQUEST;
      if (error.message && error.message.includes('not found')) {
        status = HTTP_STATUS.NOT_FOUND;
      } else if (error.message && error.message.includes('unauthorized')) {
        status = HTTP_STATUS.UNAUTHORIZED;
      } else {
        status = HTTP_STATUS.INTERNAL_SERVER_ERROR;
      }

      responseObject.message = error.message || 'An error occurred';
      res.status(status).send(responseObject);
      return;
    }

    responseObject = ResponseHandler.successResponse();
    responseObject.message = successMessage;
    responseObject.data = data;
    res.status(statusCode).send(responseObject);
  }

}

module.exports = ResponseHandler;
