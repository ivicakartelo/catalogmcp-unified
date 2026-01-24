import { useEffect, useState } from "react";
import { Routes, Route, Link } from "react-router-dom";

import ProductPage from "./ProductPage.js";
import Basket from "./Basket.js";
import Invoice from "./Invoice.js";

export default function Catalog() {
  const [products, setProducts] = useState([]);
  const [basket, setBasket] = useState([]);

  // Load products (READ only)
  useEffect(() => {
    fetch("http://localhost:5000/api/products")
      .then(res => res.json())
      .then(data => setProducts(data))
      .catch(err => console.error(err));
  }, []);

  return (
    <div style={{ padding: "20px" }}>
      <h1>Catalog</h1>

      {/* Navigation */}
      <nav style={{ marginBottom: "20px" }}>
        <Link to="/">Home</Link> |{" "}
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
                  </Link>{" "}
                  — ${Number(product.price).toFixed(2)}
                </li>
              ))}
            </ul>
          }
        />

        {/* PRODUCT LANDING PAGE */}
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
          element={<Basket basket={basket} />}
        />

        {/* INVOICE */}
        <Route
          path="/invoice"
          element={<Invoice basket={basket} />}
        />
      </Routes>
    </div>
  );
}