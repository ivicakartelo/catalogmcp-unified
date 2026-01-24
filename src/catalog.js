import { Routes, Route, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import ProductPage from "./productPage.js";

export default function Catalog() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    fetch("http://localhost:5000/api/products")
      .then(res => res.json())
      .then(data => setProducts(data))
      .catch(err => console.error(err));
  }, []);

  return (
    <div style={{ padding: "20px" }}>
      <h1>Catalog</h1>

      <Routes>
        <Route
          path="/"
          element={
            <ul>
              {products.map(p => (
                <li key={p.id}>
                  <Link to={`/products/${p.id}`}>
                    {p.title}
                  </Link>
                  {" "}— ${Number(p.price).toFixed(2)}
                </li>
              ))}
            </ul>
          }
        />

        <Route path="/products/:id" element={<ProductPage />} />
      </Routes>
    </div>
  );
}