const caseReferralJoiSchema = require("../validators/usercaseReferral");

const validateCaseReferral = (req, res, next) => {
  const { error } = caseReferralJoiSchema.validate(req.body, { abortEarly: false });
  
  if (error) {
    return res.status(400).json({
      message: "Validation failed",
      details: error.details.map(d => d.message)
    });
  }

  next();
};

module.exports = validateCaseReferral;
