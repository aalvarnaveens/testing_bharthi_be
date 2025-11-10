const express = require("express");
const router = express.Router();
const campaignController = require("../controllers/campaignController");


router.post("/create-campaign", campaignController.createCampaign);
router.get("/getall-campaign", campaignController.getAllCampaigns);
router.get("/:id", campaignController.getCampaignById);
router.put("/:id", campaignController.updateCampaignById);
router.delete("/:id", campaignController.deleteCampaignById);

module.exports = router;
