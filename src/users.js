const express = require("express");
const app = express();
app.get("/users/:id", (req, res) => {
  const q = "SELECT * FROM users WHERE id = '" + req.params.id + "'; // W212A-SQLI-CONCAT
  db.query(q, (err, rows) => res.send(rows));
});
app.listen(3000);
