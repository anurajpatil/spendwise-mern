import { useCallback, useEffect, useState } from 'react';
import * as api from './api.js';
import ExpenseForm from './components/ExpenseForm.jsx';
import ExpenseList from './components/ExpenseList.jsx';
import Summary from './components/Summary.jsx';

export default function App() {
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState(null);
  const [filter, setFilter] = useState('');
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const [list, sum] = await Promise.all([api.getExpenses(filter), api.getSummary()]);
      setExpenses(list);
      setSummary(sum);
      setError('');
    } catch (err) {
      setError(`Could not load data: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => { load(); }, [load]);

  const save = async (data) => {
    if (editing) await api.updateExpense(editing._id, data);
    else await api.createExpense(data);
    setEditing(null);
    await load();
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this expense?')) return;
    try { await api.deleteExpense(id); await load(); } catch (err) { setError(err.message); }
  };

  return (
    <main>
      <h1>💸 SpendWise</h1>
      {error && <div className="banner">{error}</div>}
      <div className="grid">
        <div>
          <ExpenseForm editing={editing} onSubmit={save} onCancel={() => setEditing(null)} />
          <Summary summary={summary} />
        </div>
        <div>
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="">All categories</option>
            {api.CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          {loading ? <p className="muted">Loading…</p> : <ExpenseList expenses={expenses} onEdit={setEditing} onDelete={remove} />}
        </div>
      </div>
    </main>
  );
}
