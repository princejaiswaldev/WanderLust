//all required modules

const express = require("express");
const app = express();
const mongoose = require("mongoose");
const port = 8080;
const mongo_url = "mongodb://127.0.0.1:27017/wanderlust";
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require("./utils/ExpressError.js");
const Review = require("./models/review.js");
const listings = require("./routes/listings.js");
const review = require("./routes/reviews.js");
const session = require("express-session");
const flash = require("connect-flash");

//app configuration

const sessionoptions = {
  secret: "mysecretcode",
  resave: false,
  saveUninitialized: true,
  cookie: {
    expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  },
  httpOnly: true,
};

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.engine("ejs", ejsMate);
app.use(express.static(path.join(__dirname, "/public")));

//database connection

async function main() {
  await mongoose.connect(mongo_url);
}

main()
  .then((res) => {
    console.log("db connected");
  })
  .catch((err) => {
    console.log(err);
  });

//routes

//index route

app.get("/", (req, res) => {
  res.send("hii its working");
});

app.use(session(sessionoptions));
app.use(flash());

app.use((req, res, next) => {
  res.locals.success = req.flash("success");
  res.locals.deleted = req.flash("deleted");
  next();
});
//all
app.use("/listings", listings);
app.use("/listings/:id/review", review);

//middlewares

//error handling middleware funtion

app.all("/{*splat}", (req, res, next) => {
  next(new ExpressError(404, "page not found"));
});

app.use((err, req, res, next) => {
  let { status = 500, message = "something went wrong" } = err;
  console.log(err);
  res.status(status).render("Error.ejs", { message });
});

//server connection
app.listen(port, () => {
  console.log(`listening on port ${port}`);
});
