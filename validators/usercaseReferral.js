const Joi = require("joi");

const caseReferralJoiSchema = Joi.object({
  patientName: Joi.string().required(),
  patientAge: Joi.string().required(),
  patientGender: Joi.string().required(),
  ReferencePhone: Joi.string()
    .pattern(/^[0-9]{10}$/)
    .required()
    .messages({
      "string.pattern.base": `"ReferencePhone" must be a 10-digit number`,
       "string.empty": `"patientPhone" is required`,
    }), 
 patientPhone: Joi.string()
  .pattern(/^[0-9]{10}$/) 
  .required()
  .messages({
    "string.pattern.base": `"patientPhone" must be a 10-digit number`,
    "string.empty": `"patientPhone" is required`,
  }),
    
  departmentId: Joi.string().required(),
  currentDoctorId: Joi.string().required(),
  doctorId: Joi.string().required(),
  previousDoctorId:Joi.string().required(),
  notes: Joi.string().optional(),
  status: Joi.string().valid("pending", "complete", "close"),
  Forum: Joi.string(),
  ForumReferredBY: Joi.string(),
  ifForum: Joi.boolean(),
  referalView: Joi.boolean(),
  points: Joi.number().integer().min(0),
  isBlocked: Joi.boolean()
});

module.exports = caseReferralJoiSchema;
