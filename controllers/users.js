const User = require("../models/user.js");

module.exports.signUpForm = (req, res) => {
  res.render("users/signupform.ejs");
};

module.exports.addNewUser = async (req, res, next) => {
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
};

module.exports.logInForm = (req, res) => {
  res.render("users/loginform.ejs");
};

module.exports.loginUser = (req, res) => {
  req.flash("success", "Welcome back to Wanderlust");
  res.redirect(res.locals.redirectUrl || "/listings");
};

module.exports.logOutUser = (req, res) => {
  req.logout((err) => {
    if (err) {
      next(err);
    }
    req.flash("success", "Logged you out");
    res.redirect("/listings");
  });
};
