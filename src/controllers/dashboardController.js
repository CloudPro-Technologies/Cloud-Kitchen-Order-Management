function showDashboard(request, response) {
  response.render("dashboard", {
    pageTitle: "Cloud Kitchen | Order Management"
  });
}

module.exports = { showDashboard };
