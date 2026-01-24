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

    app.listen(5000, () => {
      console.log("Server running on http://localhost:5000");
    });
  } catch (err) {
    console.error(err);
  }
}

startServer();