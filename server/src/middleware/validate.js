const AppError = require('../utils/AppError');

const validate = (schema, source = 'body') => (req, _res, next) => {
  const result = schema.safeParse(req[source]);
  if (!result.success) {
    const errors = {};
    for (const issue of result.error.issues) {
      const key = issue.path.join('.') || '_form';
      if (!errors[key]) {
        errors[key] = issue.message;
      }
    }
    const firstMsg = Object.values(errors)[0] || 'Validation failed';
    return next(new AppError(firstMsg, 400, errors));
  }
  req[source] = result.data;
  next();
};

module.exports = validate;
