const Joi = require("joi");

const toggleBlockSchema = Joi.object({
  isBlocked: Joi.boolean() // optional, backend will toggle
});

module.exports = toggleBlockSchema;