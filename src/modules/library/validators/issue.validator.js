const Joi = require('joi');

const issueSchema = Joi.object({
  book_id: Joi.number().integer().required(),
  user_id: Joi.number().integer().required(),
  issue_date: Joi.date().iso().required(),
  due_date: Joi.date().iso().greater(Joi.ref('issue_date')).required().messages({
    'date.greater': 'Due date must be after issue date'
  })
});

const validateIssue = (data) => {
  return issueSchema.validate(data, { abortEarly: false });
};

module.exports = {
  validateIssue
};
