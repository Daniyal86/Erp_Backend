const Joi = require('joi');

const validateApplication = (data) => {
  const schema = Joi.object({
    full_name: Joi.string().min(3).max(150).required(),
    email: Joi.string().email().required(),
    phone: Joi.string().pattern(/^[0-9+\-\s()]*$/).min(10).max(20).required(),
    course_id: Joi.number().integer().required(),
    remarks: Joi.string().max(500).optional().allow('', null)
  });

  return schema.validate(data);
};

module.exports = {
  validateApplication
};
