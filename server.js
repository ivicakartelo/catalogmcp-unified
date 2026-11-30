import { randomUUID } from "node:crypto";
import express from "express";
import mysql from "mysql2/promise";
import cors from "cors";
import { askAI } from "./aiClient.js";

const app = express();

app.use(cors());
app.use(express.json());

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
      const [rows] = await db.query(
        "SELECT id, title, price FROM products"
      );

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
        return res.status(404).json({
          message: "Product not found",
        });
      }

      res.json(rows[0]);
    });

    // AI
    
app.post("/api/ask-ai", async (req, res) => {
  const traceId = randomUUID();

  console.log(`\n[${traceId}] EXPRESS: AI request received`);

  try {
    const { question } = req.body;

    console.log(`[${traceId}] EXPRESS: Question: ${question}`);

    const result = await askAI(question, traceId);

    console.log(`[${traceId}] EXPRESS: AI request completed`);

    res.json({
      ...result,
      traceId,
    });

  } catch (error) {
    console.error(`[${traceId}] EXPRESS ERROR:`, error);

    res.status(500).json({
      message: "AI request failed",
      traceId,
    });
  }
});

    app.listen(5001, () => {
      console.log(
        "Server running on http://localhost:5001"
      );
    });

  } catch (err) {
    console.error(err);
  }
}

startServer();