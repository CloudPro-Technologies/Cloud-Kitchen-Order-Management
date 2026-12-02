const app = require("./src/app");

const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`Cloud Kitchen is running at http://localhost:${port}`);
});
