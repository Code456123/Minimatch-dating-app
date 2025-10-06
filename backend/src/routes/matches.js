const express = require("express");
const router = express.Router();
const matchController = require("../controllers/matchController");
const auth = require("../middleware/auth");

router.get("/", auth, matchController.getMatches);
router.get("/matched", auth, matchController.getMatchedUsers);
router.post("/like/:userId", auth, matchController.likeUser);
router.post("/pass/:userId", auth, matchController.passUser);

module.exports = router;