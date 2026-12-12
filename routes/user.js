const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/WrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");

const User = require("../models/user.js");
const { saveRedirectUrl } = require("../middleware.js");
const passport = require("passport");

router.get("/signup", (req, res) => {
  res.render("users/signupform.ejs");
});

router.post(
  "/signup",
  wrapAsync(async (req, res, next) => {
    try {
      let { username, email, password } = req.body;
      const user = new User({ username, email });
      const reg_user = await User.register(user, password);
      console.log(reg_user);
      req.login(reg_user, (err) => {
        if (err) {
          console.log(err);
          return next(err);
        }
        req.flash("success", "Welcome to Wanderlust");
        res.redirect("/listings");
      });
    } catch (e) {
      req.flash("error", e.message);
      res.redirect("/signup");
    }
  }),
);

router.get("/login", (req, res) => {
  res.render("users/loginform.ejs");
});

router.post(
  "/login",
  saveRedirectUrl,
  passport.authenticate("local", {
    failureRedirect: "/login",
    failureFlash: true,
  }),
  (req, res) => {
    req.flash("success", "Welcome back to Wanderlust");
    res.redirect(res.locals.redirectUrl || "/listings");
  },
);

router.get("/logout", (req, res) => {
  req.logout((err) => {
    if (err) {
      next(err);
    }
    req.flash("success", "Logged you out");
    res.redirect("/listings");
  });
});
module.exports = router;
