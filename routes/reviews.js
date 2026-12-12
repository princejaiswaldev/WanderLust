const express = require("express");
const router = express.Router({ mergeParams: true });
const wrapAsync = require("../utils/WrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const { reviewSchema } = require("../schema.js");
const Review = require("../models/review.js");
const List = require("../models/listing.js");
const {
  isLoggedIn,
  validateReview,
  isReviewAuthor,
} = require("../middleware.js");

//review validation middleware

//review route

router.post(
  "/",
  isLoggedIn,
  validateReview,
  wrapAsync(async (req, res) => {
    let { id } = req.params;
    let { review } = req.body;

    let listing = await List.findById(id);

    let new_review = await new Review(review);

    new_review.author = req.user._id;

    console.log(new_review);

    listing.reviews.push(new_review);

    console.log(new_review);

    await new_review.save();
    await listing.save();
    req.flash("success", "New Review Added!");

    res.redirect(`/listings/${id}/show`);
  }),
);

//review delete route

router.delete(
  "/:reviewId",
  isLoggedIn,
  isReviewAuthor,
  wrapAsync(async (req, res) => {
    let { id, reviewId } = req.params;

    await List.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });
    await Review.findByIdAndDelete(reviewId);
    req.flash("success", "Review Deleted!");

    res.redirect(`/listings/${id}/show`);
  }),
);

module.exports = router;
