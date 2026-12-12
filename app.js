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
const user = require("./routes/user.js");
const session = require("express-session");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");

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

//server connection
app.listen(port, () => {
  console.log(`listening on port ${port}`);
});

//index route

app.get("/", (req, res) => {
  res.send("hii its working");
});

app.use(session(sessionoptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req, res, next) => {
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  res.locals.curr_user = req.user;
  next();
});

app.get("/register", async (req, res) => {
  const fakeuser = new User({
    email: "prince@gmail.com",
    username: "prince",
  });
  let reg_user = await User.register(fakeuser, "prince123");
  res.send(reg_user);
});

//all
app.use("/listings", listings);
app.use("/listings/:id/review", review);
app.use("/", user);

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
