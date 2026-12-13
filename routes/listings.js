const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/WrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const { listingSchema } = require("../schema.js");
const review = require("../models/review.js");
const { isLoggedIn, isOwner, validateListing } = require("../middleware.js");
const listingControllers = require("../controllers/listings.js");

//listings route

//index route

router.get("/", wrapAsync(listingControllers.index));

//show route

router.get("/:id/show", wrapAsync(listingControllers.showlistings));

//new form route

router.get("/new", isLoggedIn, listingControllers.renderNewForm);

router.post(
  "/new",
  isLoggedIn,
  validateListing,
  wrapAsync(listingControllers.AddnewListing),
);

//edit form route

router.get(
  "/:id/edit",
  isLoggedIn,
  isOwner,
  wrapAsync(listingControllers.editForm),
);

router.put(
  "/:id/edit",
  isLoggedIn,
  isOwner,
  validateListing,
  wrapAsync(listingControllers.AddUpdatedListings),
);

//delete route

router.delete(
  "/:id",
  isLoggedIn,
  isOwner,
  wrapAsync(listingControllers.destroyListings),
);

module.exports = router;
