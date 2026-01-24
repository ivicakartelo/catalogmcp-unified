import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";

export default function ProductPage({ basket, setBasket }) {
  const { id } = useParams();
  const [product, setProduct] = useState(null);

  useEffect(() => {
    fetch(`http://localhost:5000/api/products/${id}`)
      .then(res => res.json())
      .then(data => setProduct(data))
      .catch(err => console.error(err));
  }, [id]);

  if (!product) return <p>Loading...</p>;

  const addToBasket = () => {
    setBasket([...basket, product]);
  };

  return (
    <div>
      <h2>{product.title}</h2>
      <p>{product.description}</p>
      <p>
        <strong>Price:</strong> ${Number(product.price).toFixed(2)}
      </p>

      <button onClick={addToBasket}>
        Add to Basket
      </button>
    </div>
  );
}