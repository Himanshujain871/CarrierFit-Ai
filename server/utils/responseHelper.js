/**
 * server/utils/responseHelper.js
 * Standardized API response helpers.
 */

/**
 * Send a success response.
 * @param {import('express').Response} res
 * @param {object} data - Response payload
 * @param {string} message
 * @param {number} statusCode
 */
const sendSuccess = (res, data = {}, message = 'Success', statusCode = 200) => {
  res.status(statusCode).json({
    status: 'success',
    message,
    data,
  });
};

/**
 * Send a created (201) response.
 */
const sendCreated = (res, data = {}, message = 'Created successfully') => {
  sendSuccess(res, data, message, 201);
};

/**
 * Send a paginated list response.
 */
const sendList = (res, items, total, page, limit, message = 'Data retrieved') => {
  res.status(200).json({
    status: 'success',
    message,
    data: items,
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    },
  });
};

module.exports = { sendSuccess, sendCreated, sendList };
