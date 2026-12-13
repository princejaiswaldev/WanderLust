const List = require("../models/listing.js");
const { listingSchema } = require("../schema.js");
const review = require("../models/review.js");

module.exports.index = async (req, res) => {
  let all_list = await List.find({});

  res.render("listings/index.ejs", { all_list });
};

module.exports.showlistings = async (req, res) => {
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
};

module.exports.renderNewForm = (req, res) => {
  res.render("listings/new.ejs");
};

module.exports.AddnewListing = async (req, res, next) => {
  let { listing } = req.body;
  let list = await List.insertOne(listing);
  console.log(req.user);
  console.log("----------------------------------------");
  list.owner = req.user._id;
  console.log(list.owner);
  await list.save();
  req.flash("success", "New Listing Created!");

  res.redirect("/listings");
};

module.exports.editForm = async (req, res) => {
  let { id } = req.params;

  const list = await List.findById(id);
  if (!list) {
    req.flash("error", "Listing not exist");
    res.redirect("/listings");
  } else {
    res.render("listings/edit.ejs", { list });
  }
};

module.exports.AddUpdatedListings = async (req, res) => {
  let { id } = req.params;
  let { listing } = req.body;
  await List.findByIdAndUpdate(id, { ...listing });

  req.flash("success", "Listing Updated!");

  res.redirect(`/listings/${id}/show`);
};

module.exports.destroyListings = async (req, res) => {
  let { id } = req.params;

  await List.findByIdAndDelete(id);

  req.flash("success", "Listing Deleted!");

  res.redirect("/listings");
};
