import { useEffect, useState } from "react";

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

      <ul>
        {products.map(p => (
          <li key={p.id}>
            {p.title} — ${Number(p.price).toFixed(2)}
          </li>
        ))}
      </ul>
    </div>
  );
}