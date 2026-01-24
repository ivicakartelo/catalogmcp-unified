import express from "express";
import mysql from "mysql2/promise";
import cors from "cors";

const app = express();
app.use(cors());

let db;

async function startServer() {
  try {
    db = await mysql.createConnection({
      host: "localhost",
      user: "root",
      password: "",
      database: "crud",
    });

    console.log("MySQL connected");

    // READ: get all products
    app.get("/api/products", async (req, res) => {
      const [rows] = await db.query("SELECT id, title, price FROM products");
      res.json(rows);
    });

    // READ: get single product
    app.get("/api/products/:id", async (req, res) => {
  const { id } = req.params;

  const [rows] = await db.query(
    "SELECT * FROM products WHERE id = ?",
    [id]
  );

  if (rows.length === 0) {
    return res.status(404).json({ message: "Product not found" });
  }

  res.json(rows[0]);
});


    app.listen(5000, () => {
      console.log("Server running on http://localhost:5000");
    });
  } catch (err) {
    console.error(err);
  }
}

startServer();