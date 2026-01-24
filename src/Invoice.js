export default function Invoice({ basket }) {
  const total = basket.reduce(
    (sum, item) => sum + Number(item.price),
    0
  );

  return (
    <div>
      <h2>Invoice</h2>

      <ul>
        {basket.map((item, index) => (
          <li key={index}>
            {item.title} — ${Number(item.price).toFixed(2)}
          </li>
        ))}
      </ul>

      <h3>Total: ${total.toFixed(2)}</h3>
    </div>
  );
}