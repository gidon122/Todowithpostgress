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
    <main className="min-h-screen bg-[#f4f7fb] px-4 py-10 text-slate-900 sm:px-6 sm:py-16">
      <section className="mx-auto w-full max-w-2xl">
        <header className="mb-6 flex items-end justify-between">
          <div>
            <p className="mb-1 text-sm font-semibold uppercase tracking-[0.18em] text-indigo-600">
              My tasks
            </p>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Today&apos;s focus
            </h1>
          </div>
          <div className="rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-slate-500 shadow-sm ring-1 ring-slate-200">
            {todos.filter((todo) => todo.completed).length}/{todos.length} done
          </div>
        </header>

        <div className="overflow-hidden rounded-3xl bg-white shadow-[0_20px_50px_-20px_rgba(15,23,42,0.25)] ring-1 ring-slate-200/70">
          <form
            onSubmit={handleAddTodo}
            className="flex gap-3 border-b border-slate-100 p-4 sm:p-5"
          >
            <input
              type="text"
              placeholder="What needs to be done?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-50 sm:px-5"
              disabled={!description.trim()}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                fill="currentColor"
                className="h-5 w-5"
              >
                <path d="M10 3a1 1 0 0 1 1 1v5h5a1 1 0 1 1 0 2h-5v5a1 1 0 1 1-2 0v-5H4a1 1 0 1 1 0-2h5V4a1 1 0 0 1 1-1Z" />
              </svg>
              <span className="hidden sm:inline">Add task</span>
            </button>
          </form>

          {todos.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-7 w-7">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                </svg>
              </div>
              <h2 className="font-semibold text-slate-800">All clear</h2>
              <p className="mt-1 text-sm text-slate-500">Add a task to get started.</p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 px-4 sm:px-5">
              {todos.map((todo) => (
                <li
                  key={todo.id}
                  className="group flex items-center gap-3 py-4"
                >
                  <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
                    <input
                      type="checkbox"
                      checked={todo.completed}
                      onChange={() => handleToggleTodo(todo)}
                      className="h-5 w-5 shrink-0 rounded border-slate-300 accent-indigo-600 focus:ring-indigo-500"
                    />
                    <span
                      className={`break-words transition ${
                        todo.completed
                          ? 'text-slate-400 line-through decoration-slate-300'
                          : 'font-medium text-slate-700'
                      }`}
                    >
                      {todo.description}
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={() => handleDeleteTodo(todo.id)}
                    aria-label={`Delete ${todo.description}`}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 opacity-70 transition hover:bg-red-50 hover:text-red-600 focus:outline-none focus:ring-4 focus:ring-red-100 sm:opacity-0 sm:group-hover:opacity-100"
                  >
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673A2.25 2.25 0 0 1 15.916 21H8.084a2.25 2.25 0 0 1-2.244-2.327L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </main>
  );
}

export default App;