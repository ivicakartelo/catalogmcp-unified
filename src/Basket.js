import { Link } from "react-router-dom";

export default function Basket({ basket }) {
  const total = basket.reduce(
    (sum, item) => sum + Number(item.price),
    0
  );

  return (
    <div>
      <h2>Basket</h2>

      {basket.length === 0 && <p>Basket is empty</p>}

      <ul>
        {basket.map((item, index) => (
          <li key={index}>
            {item.title} — ${Number(item.price).toFixed(2)}
          </li>
        ))}
      </ul>

      {basket.length > 0 && (
        <Link to="/invoice">
          <button>Invoice</button>
        </Link>
      )}
    </div>
  );
}