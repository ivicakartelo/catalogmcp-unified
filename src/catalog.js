import { useEffect, useState } from "react";
import { Routes, Route, Link } from "react-router-dom";

import ProductPage from "./ProductPage.js";
import Basket from "./Basket.js";
import Invoice from "./Invoice.js";

export default function Catalog() {
  const [products, setProducts] = useState([]);
  const [basket, setBasket] = useState([]);

  // AI
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");

  // Load products
  useEffect(() => {
  const loadProducts = async () => {
    try {
      const response = await fetch("http://localhost:5001/api/products");
      const data = await response.json();
      setProducts(data);
    } catch (err) {
      console.error(err);
    }
  };

  loadProducts();
}, []);

  // Ask AI
  async function askAI() {
    if (!question.trim()) return;

    try {
      setAnswer("Thinking...");

      console.log("REACT: Sending question to Express", question);

      const response = await fetch(
        "http://localhost:5001/api/ask-ai",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            question: question,
          }),
        }
      );

      const data = await response.json();
      console.log(`[${data.traceId}] REACT: Response received`, data);

setAnswer(data.answer);

// Execute AI basket action
if (data.basketAction?.type === "ADD_TO_BASKET") {
  console.log(
    `[${data.traceId}] REACT: Adding product to basket`,
    data.basketAction.product
  );
  setBasket(prevBasket => [
    ...prevBasket,
    data.basketAction.product,
  ]);
}
    } catch (error) {
      console.error(error);
      setAnswer("Sorry, something went wrong.");
    }
  }

  return (
    <div style={{ padding: "20px" }}>

      <h1>Catalog</h1>

      {/* AI */}
      <div
        style={{
          marginBottom: "30px",
          padding: "20px",
          border: "1px solid #ccc",
        }}
      >
        <h2>Ask our AI</h2>

        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Do you have laptops?"
          style={{
            width: "300px",
            padding: "10px",
          }}
        />

        <button
          onClick={askAI}
          style={{
            marginLeft: "10px",
            padding: "10px 15px",
          }}
        >
          Ask AI
        </button>

        {answer && (
          <p>
            <strong>AI:</strong> {answer}
          </p>
        )}
      </div>

      {/* Navigation */}
      <nav style={{ marginBottom: "20px" }}>
        <Link to="/">Home</Link>
        {" | "}
        <Link to="/basket">
          Basket ({basket.length})
        </Link>
      </nav>

      <Routes>

        {/* HOME / CATALOG */}
        <Route
          path="/"
          element={
            <ul>
              {products.map(product => (
                <li key={product.id}>
                  <Link to={`/products/${product.id}`}>
                    {product.title}
                  </Link>
                  {" — "}
                  ${Number(product.price).toFixed(2)}
                </li>
              ))}
            </ul>
          }
        />

        {/* PRODUCT PAGE */}
        <Route
          path="/products/:id"
          element={
            <ProductPage
              basket={basket}
              setBasket={setBasket}
            />
          }
        />

        {/* BASKET */}
        <Route
          path="/basket"
          element={
            <Basket basket={basket} />
          }
        />

        {/* INVOICE */}
        <Route
          path="/invoice"
          element={
            <Invoice basket={basket} />
          }
        />

      </Routes>

    </div>
  );
}