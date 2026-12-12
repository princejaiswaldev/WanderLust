const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/WrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const { listingSchema } = require("../schema.js");
const List = require("../models/listing.js");
const review = require("../models/review.js");
const { isLoggedIn, isOwner, validateListing } = require("../middleware.js");

//listing validation middleware

//listings route

router.get(
  "/",
  wrapAsync(async (req, res) => {
    let all_list = await List.find({});

    res.render("listings/index.ejs", { all_list });
  }),
);

//show route

router.get(
  "/:id/show",
  wrapAsync(async (req, res) => {
    let { id } = req.params;

    let list = await List.findById(id)
      .populate({ path: "reviews", populate: { path: "author" } })
      .populate("owner");

    if (!list) {
      req.flash("error", "Listing not exist");
      res.redirect("/listings");
    } else {
      res.render("listings/show.ejs", { list, review });
    }
  }),
);

//new form route

router.get("/new", isLoggedIn, (req, res) => {
  res.render("listings/new.ejs");
});

router.post(
  "/new",
  isLoggedIn,
  validateListing,
  wrapAsync(async (req, res, next) => {
    let { listing } = req.body;
    let list = await List.insertOne(listing);
    console.log(req.user);
    console.log("----------------------------------------");
    list.owner = req.user._id;
    console.log(list.owner);
    await list.save();
    req.flash("success", "New Listing Created!");

    res.redirect("/listings");
  }),
);

//edit form route

router.get(
  "/:id/edit",
  isLoggedIn,
  isOwner,
  wrapAsync(async (req, res) => {
    let { id } = req.params;

    const list = await List.findById(id);
    if (!list) {
      req.flash("error", "Listing not exist");
      res.redirect("/listings");
    } else {
      res.render("listings/edit.ejs", { list });
    }
  }),
);

router.put(
  "/:id/edit",
  isLoggedIn,
  isOwner,
  validateListing,
  wrapAsync(async (req, res) => {
    let { id } = req.params;
    let { listing } = req.body;
    await List.findByIdAndUpdate(id, { ...listing });

    req.flash("success", "Listing Updated!");

    res.redirect(`/listings/${id}/show`);
  }),
);

//delete route

router.delete(
  "/:id",
  isLoggedIn,
  isOwner,
  isOwner,
  wrapAsync(async (req, res) => {
    let { id } = req.params;

    await List.findByIdAndDelete(id);

    req.flash("success", "Listing Deleted!");

    res.redirect("/listings");
  }),
);

module.exports = router;
