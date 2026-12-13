const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/WrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");

const User = require("../models/user.js");
const { saveRedirectUrl } = require("../middleware.js");
const passport = require("passport");
const userController = require("../controllers/users.js");

router.get("/signup", userController.signUpForm);

router.post("/signup", wrapAsync(userController.addNewUser));

router.get("/login", userController.logInForm);

router.post(
  "/login",
  saveRedirectUrl,
  passport.authenticate("local", {
    failureRedirect: "/login",
    failureFlash: true,
  }),
  userController.loginUser,
);

router.get("/logout", userController.logOutUser);
module.exports = router;
