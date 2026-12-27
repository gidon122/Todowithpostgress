function TodoPanel({
  list,
  todos,
  newTodoText,
  onNewTodoTextChange,
  onAddTodo,
  editingTodoId,
  editingTodoText,
  onEditingTodoTextChange,
  onStartEditing,
  onCancelEditing,
  onSaveTodoEdit,
  onToggleTodo,
  onDeleteTodo,
}) {
  return (
    <main className="min-h-72 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      {list ? (
        <>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
                Current list
              </p>
              <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900">{list.name}</h2>
            </div>
            <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
              {list.open_count} open item(s)
            </span>
          </div>

          <form onSubmit={onAddTodo} className="mb-5 flex gap-2">
            <input
              type="text"
              value={newTodoText}
              onChange={(event) => onNewTodoTextChange(event.target.value)}
              placeholder="Add an item..."
              aria-label="New item"
              className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
            />
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              Add item
            </button>
          </form>

          {todos.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 px-4 py-10 text-center">
              <p className="text-sm font-medium text-slate-700">Nothing here yet</p>
              <p className="mt-1 text-sm text-slate-500">Add an item above to get started.</p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {todos.map((todo) => (
                <TodoItem
                  key={todo.id}
                  todo={todo}
                  isEditing={editingTodoId === todo.id}
                  editingText={editingTodoText}
                  onEditingTextChange={onEditingTodoTextChange}
                  onStartEditing={onStartEditing}
                  onCancelEditing={onCancelEditing}
                  onSave={onSaveTodoEdit}
                  onToggle={onToggleTodo}
                  onDelete={onDeleteTodo}
                />
              ))}
            </ul>
          )}
        </>
      ) : (
        <div className="grid min-h-60 place-items-center rounded-xl border border-dashed border-slate-200 bg-slate-50 px-6 text-center">
          <div>
            <p className="font-medium text-slate-700">Choose a list to get started</p>
            <p className="mt-1 text-sm text-slate-500">
              Create a list or select one from the sidebar to view its items.
            </p>
          </div>
        </div>
      )}
    </main>
  );
}

function TodoItem({
  todo,
  isEditing,
  editingText,
  onEditingTextChange,
  onStartEditing,
  onCancelEditing,
  onSave,
  onToggle,
  onDelete,
}) {
  return (
    <li className="flex flex-wrap items-center gap-3 py-3.5">
      {isEditing ? (
        <>
          <input
            type="text"
            value={editingText}
            onChange={(event) => onEditingTextChange(event.target.value)}
            aria-label="Edit item"
            className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onSave(todo)}
              className="rounded-md bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Save
            </button>
            <button
              type="button"
              onClick={onCancelEditing}
              className="rounded-md border border-slate-300 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>
        </>
      ) : (
        <>
          <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => onToggle(todo)}
              className="size-4 shrink-0 rounded border-slate-300 accent-blue-600 focus:ring-blue-500"
            />
            <span
              className={`break-words text-sm ${
                todo.completed ? 'text-slate-400 line-through' : 'text-slate-700'
              }`}
            >
              {todo.description}
            </span>
          </label>
          <div className="ml-auto flex gap-1">
            <button
              type="button"
              onClick={() => onStartEditing(todo)}
              aria-label={`Edit ${todo.description}`}
              className="rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => onDelete(todo)}
              aria-label={`Delete ${todo.description}`}
              className="rounded-md px-2.5 py-1.5 text-xs font-medium text-red-500 hover:bg-red-50 hover:text-red-700"
            >
              Delete
            </button>
          </div>
        </>
      )}
    </li>
  );
}

export default TodoPanel;
