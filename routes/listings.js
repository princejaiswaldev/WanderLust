const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/WrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const { listingSchema } = require("../schema.js");
const List = require("../models/listing.js");

//listing validation middleware

const validateListing = (req, res, next) => {
  let { error } = listingSchema.validate(req.body);
  if (error) {
    let errmsg = error.details.map((el) => el.message).join(",");
    throw new ExpressError(400, errmsg);
  }
  next();
};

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

    let list = await List.findById(id).populate("reviews");

    res.render("listings/show.ejs", { list });
  }),
);

//new form route

router.get("/new", (req, res) => {
  res.render("listings/new.ejs");
});

router.post(
  "/new",
  validateListing,
  wrapAsync(async (req, res, next) => {
    let { listing } = req.body;
    let list = await List.insertOne(listing);

    await list.save();
    req.flash("success", "New Listing Created!");

    res.redirect("/listings");
  }),
);

//edit form route

router.get(
  "/:id/edit",
  wrapAsync(async (req, res) => {
    let { id } = req.params;

    const list = await List.findById(id);

    res.render("listings/edit.ejs", { list });
  }),
);

router.put(
  "/:id/edit",
  validateListing,
  wrapAsync(async (req, res) => {
    let { id } = req.params;
    let { listing } = req.body;
    await List.findByIdAndUpdate(id, { ...listing });

    res.redirect(`/listings/${id}/show`);
  }),
);

//delete route

router.delete(
  "/:id",
  wrapAsync(async (req, res) => {
    let { id } = req.params;

    await List.findByIdAndDelete(id);

    req.flash("deleted", "List Deleted!");

    res.redirect("/listings");
  }),
);

module.exports = router;
