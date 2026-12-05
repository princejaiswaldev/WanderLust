const express = require("express");
const app = express();
const cookieParser = require("cookie-parser");
const session = require("express-session");
const flash = require("connect-flash");
const path = require("path");
const sessionOptions = {
  secret: "secretcode",
  resave: true,
  saveUninitialized: true,
};

app.use(session(sessionOptions));
app.use(flash());

app.use((req, res, next) => {
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  next();
});

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

const port = 3000;

app.listen(port, () => {
  console.log(`listening on port ${port}`);
});

app.get("/", (req, res) => {
  res.send("hello");
});

app.get("/register", (req, res) => {
  let { name = "anonymous" } = req.query;
  req.session.name = name;
  console.log(req.session);
  console.log(req.session.name);
  if (name === "anonymous") {
    req.flash("error", "user not registerd");
  } else {
    req.flash("success", "user registerd successfully");
  }
  res.redirect("/greet");
});

app.get("/greet", (req, res) => {
  res.render("greet.ejs", {
    name: req.session.name,
  });
});
