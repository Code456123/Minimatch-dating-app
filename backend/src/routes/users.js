const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");
const auth = require("../middleware/auth");
const upload = require("../middleware/upload");

router.get("/profile", auth, userController.getProfile);
router.put("/profile", auth, userController.updateProfile);
router.post("/upload-photo", auth, upload.single('photo'), userController.uploadPhoto);
router.delete("/photos/:photoId", auth, userController.deletePhoto);
router.put("/photos/:photoId/main", auth, userController.setMainPhoto);
router.get("/:id", auth, userController.getUserById);

module.exports = router;