const Joi = require('joi');

const bookSchema = Joi.object({
  title: Joi.string().required().messages({
    'string.empty': 'Title is required'
  }),
  author: Joi.string().required().messages({
    'string.empty': 'Author is required'
  }),
  category: Joi.string().allow('', null),
  isbn: Joi.string().allow('', null),
  publisher: Joi.string().allow('', null),
  publication_year: Joi.number().integer().min(1000).max(new Date().getFullYear()).allow(null),
  total_copies: Joi.number().integer().min(0).required(),
  shelf_location: Joi.string().allow('', null)
});

const validateBook = (data) => {
  return bookSchema.validate(data, { abortEarly: false });
};

module.exports = {
  validateBook
};
