const express = require("express");
const path = require("path");
const dashboardRoutes = require("./routes/dashboardRoutes");

const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, "..", "public")));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use("/", dashboardRoutes);

app.use((request, response) => {
  response.status(404).send("Page not found");
});

module.exports = app;
