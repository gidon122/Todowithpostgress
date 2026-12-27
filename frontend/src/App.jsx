import { useState, useEffect } from 'react';

const API_URL = 'http://localhost:5000/todos';

function App() {
  const [todos, setTodos] = useState([]);
  const [description, setDescription] = useState('');

  // READ: Fetch all todos when the page loads
  const getTodos = async () => {
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      setTodos(data);
    } catch (err) {
      console.error('Error fetching todos:', err.message);
    }
  };

  useEffect(() => {
    getTodos();
  }, []);

  // CREATE: Add a new todo
  const handleAddTodo = async (e) => {
    e.preventDefault();
    if (!description.trim()) return;

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description }),
      });
      const newTodo = await response.json();
      setTodos([...todos, newTodo]);
      setDescription('');
    } catch (err) {
      console.error('Error adding todo:', err.message);
    }
  };

  // UPDATE: Toggle completed status
  const handleToggleTodo = async (todo) => {
    try {
      const response = await fetch(`${API_URL}/${todo.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description: todo.description,
          completed: !todo.completed,
        }),
      });
      const updatedTodo = await response.json();
      setTodos(todos.map((t) => (t.id === todo.id ? updatedTodo : t)));
    } catch (err) {
      console.error('Error updating todo:', err.message);
    }
  };

  // DELETE: Remove a todo
  const handleDeleteTodo = async (id) => {
    try {
      await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      setTodos(todos.filter((todo) => todo.id !== id));
    } catch (err) {
      console.error('Error deleting todo:', err.message);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-10 text-slate-100 sm:px-6 sm:py-16">
      <main className="mx-auto w-full max-w-2xl">
        <header className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500 shadow-lg shadow-violet-950/40">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-6 w-6"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 11l2 2 4-4" />
              <rect x="3" y="3" width="18" height="18" rx="5" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            My Tasks
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            {todos.length === 0
              ? 'Add your first task to get started'
              : `${todos.filter((todo) => todo.completed).length} of ${todos.length} completed`}
          </p>
        </header>

        <form
          onSubmit={handleAddTodo}
          className="mb-5 flex gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-3 shadow-2xl shadow-black/20"
        >
          <input
            type="text"
            placeholder="What needs to be done?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="min-w-0 flex-1 rounded-xl bg-transparent px-3 py-2.5 text-base text-white outline-none placeholder:text-slate-500"
          />
          <button
            type="submit"
            disabled={!description.trim()}
            className="rounded-xl bg-violet-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-950/30 transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Add task
          </button>
        </form>

        {todos.length > 0 ? (
          <ul className="space-y-3">
            {todos.map((todo) => (
              <li
                key={todo.id}
                className="group flex items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/80 px-4 py-3.5 transition hover:border-slate-700 hover:bg-slate-900"
              >
                <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
                  <input
                    type="checkbox"
                    checked={todo.completed}
                    onChange={() => handleToggleTodo(todo)}
                    className="h-5 w-5 shrink-0 rounded border-slate-600 accent-violet-500"
                  />
                  <span
                    className={`break-words text-sm sm:text-base ${
                      todo.completed
                        ? 'text-slate-500 line-through decoration-slate-600'
                        : 'text-slate-100'
                    }`}
                  >
                    {todo.description}
                  </span>
                </label>
                <button
                  type="button"
                  onClick={() => handleDeleteTodo(todo.id)}
                  aria-label={`Delete ${todo.description}`}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 transition hover:bg-red-500/10 hover:text-red-400"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="h-5 w-5"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 6h18M8 6V4h8v2m-9 0l1 14h8l1-14M10 10v6m4-6v6"
                    />
                  </svg>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-800 px-6 py-12 text-center">
            <p className="text-sm text-slate-500">No tasks yet</p>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;