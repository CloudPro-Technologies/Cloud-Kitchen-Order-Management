const express = require("express");
const path = require("path");
const dashboardRoutes = require("./routes/dashboardRoutes");
const orderRoutes = require("./routes/orderRoutes");

const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, "..", "public")));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use("/api/orders", orderRoutes);
app.use("/", dashboardRoutes);

app.use((error, request, response, next) => {
  if (error instanceof SyntaxError && Object.hasOwn(error, "body")) {
    return response.status(400).json({ error: "Invalid JSON request body." });
  }

  console.error(error);
  return response.status(500).json({ error: "An unexpected server error occurred." });
});

app.use((request, response) => {
  response.status(404).send("Page not found");
});

module.exports = app;
