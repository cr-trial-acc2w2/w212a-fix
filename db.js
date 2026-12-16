const express = require("express");
const app = express();
app.get("/user", (req, res) => {
  const name = req.query.name;
  const q = "SELECT * FROM users WHERE name = '" + name + "'";
  db.query(q, (err, rows) => res.send(rows));
});
app.listen(3000);
