const Joi = require("joi");

exports.userValidationRegister = Joi.object({
  userName: Joi.string().min(3).max(50).required(),
  password: Joi.string().min(6).required(),
  DateofBirth: Joi.string().required(),
  address: Joi.string(),

  email: Joi.string().email().required(),
  departmentId: Joi.string().required(),
  gender: Joi.string().required(),
  phoneNo: Joi.string()
    .pattern(/^\d{10}$/)
    .required(),
  role: Joi.string().valid("manager", "doctor", "nurse", "admin").required(),

});
