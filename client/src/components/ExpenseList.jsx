export default function ExpenseList({ expenses, onEdit, onDelete }) {
  if (!expenses.length) return <p className="muted">No expenses yet.</p>;
  return (
    <ul className="list">
      {expenses.map((e) => (
        <li key={e._id} className="card item">
          <div>
            <strong>{e.title}</strong>
            <div className="muted">{e.category} · {e.paymentMethod} · {new Date(e.date).toLocaleDateString()}{e.note ? ` · ${e.note}` : ''}</div>
          </div>
          <div className="row">
            <span className="amount">₹{e.amount.toFixed(2)}</span>
            <button className="ghost" onClick={() => onEdit(e)}>Edit</button>
            <button className="danger" onClick={() => onDelete(e._id)}>Delete</button>
          </div>
        </li>
      ))}
    </ul>
  );
}
