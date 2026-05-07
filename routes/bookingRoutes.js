const express = require("express");
const { handleBooking } = require("../controllers/bookingController");

const router = express.Router();

router.post("/booking", handleBooking);

module.exports = router;
