import { useEffect, useState } from 'react';
import { CATEGORIES, PAYMENT_METHODS } from '../api.js';

const empty = { title: '', amount: '', category: 'Food', date: new Date().toISOString().slice(0, 10), paymentMethod: 'Cash', note: '' };

export default function ExpenseForm({ editing, onSubmit, onCancel }) {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState([]);

  useEffect(() => {
    setForm(editing ? { ...editing, date: editing.date.slice(0, 10), paymentMethod: editing.paymentMethod || 'Cash', note: editing.note || '' } : empty);
    setErrors([]);
  }, [editing]);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const problems = [];
    if (!form.title.trim()) problems.push('Title is required');
    if (!(Number(form.amount) > 0)) problems.push('Amount must be greater than 0');
    if (problems.length) return setErrors(problems);
    try {
      await onSubmit({ ...form, amount: Number(form.amount) });
      setForm(empty);
      setErrors([]);
    } catch (err) {
      setErrors(err.details?.length ? err.details : [err.message]);
    }
  };

  return (
    <form className="card form" onSubmit={submit}>
      <h2>{editing ? 'Edit expense' : 'Add expense'}</h2>
      <input name="title" placeholder="Title" value={form.title} onChange={change} maxLength={100} />
      <input name="amount" type="number" step="0.01" placeholder="Amount" value={form.amount} onChange={change} />
      <select name="category" value={form.category} onChange={change}>
        {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
      </select>
      <select name="paymentMethod" value={form.paymentMethod} onChange={change}>
        {PAYMENT_METHODS.map((pm) => <option key={pm}>{pm}</option>)}
      </select>
      <input name="date" type="date" value={form.date} onChange={change} />
      <input name="note" placeholder="Note (optional)" value={form.note} onChange={change} maxLength={300} />
      {errors.length > 0 && <ul className="errors">{errors.map((m) => <li key={m}>{m}</li>)}</ul>}
      <div className="row">
        <button type="submit">{editing ? 'Save' : 'Add'}</button>
        {editing && <button type="button" className="ghost" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
