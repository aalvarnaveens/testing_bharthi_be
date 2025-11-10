const express = require("express");
const router = express.Router();
const {createCaseClose} = require("../controllers/closeFormController");



router.post("/create-caseclose", createCaseClose);



module.exports = router;
