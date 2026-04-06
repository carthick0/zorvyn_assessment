// small helpers to keep route handlers tidy

const { validationResult } = require('express-validator');

// call this at the top of any route that uses express-validator rules
function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array().map(e => e.msg) });
  }
  next();
}

// wrap async route handlers so we don't have to write try/catch everywhere
function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = { validate, asyncHandler };
