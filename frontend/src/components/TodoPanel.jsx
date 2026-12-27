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
    <main className="min-h-72 min-w-0 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-6">
      {list ? (
        <>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
                Current list
              </p>
              <h2 className="mt-1 break-words text-xl font-bold tracking-tight text-slate-900">
                {list.name}
              </h2>
            </div>
            <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
              {list.open_count} open item(s)
            </span>
          </div>

          <form onSubmit={onAddTodo} className="mb-5 flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={newTodoText}
              onChange={(event) => onNewTodoTextChange(event.target.value)}
              placeholder="Add an item..."
              aria-label="New item"
              className="min-h-11 min-w-0 flex-1 rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
            />
            <button
              type="submit"
              className="min-h-11 w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:w-auto"
            >
              Add item
            </button>
          </form>

          {todos.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 px-4 py-8 text-center sm:py-10">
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
    <li className="grid grid-cols-1 gap-2 py-3.5 sm:flex sm:items-center sm:gap-3">
      {isEditing ? (
        <>
          <input
            type="text"
            value={editingText}
            onChange={(event) => onEditingTextChange(event.target.value)}
            aria-label="Edit item"
            className="min-h-11 min-w-0 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 sm:flex-1"
          />
          <div className="flex justify-end gap-2 sm:shrink-0">
            <button
              type="button"
              onClick={() => onSave(todo)}
              className="min-h-11 min-w-11 rounded-md bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700 sm:min-h-9 sm:min-w-0"
            >
              Save
            </button>
            <button
              type="button"
              onClick={onCancelEditing}
              className="min-h-11 min-w-11 rounded-md border border-slate-300 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 sm:min-h-9 sm:min-w-0"
            >
              Cancel
            </button>
          </div>
        </>
      ) : (
        <>
          <label className="flex min-w-0 cursor-pointer items-start gap-3 sm:flex-1 sm:items-center">
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => onToggle(todo)}
              className="mt-0.5 size-5 shrink-0 rounded border-slate-300 accent-blue-600 focus:ring-blue-500 sm:mt-0 sm:size-4"
            />
            <span
              className={`break-words text-sm ${
                todo.completed ? 'text-slate-400 line-through' : 'text-slate-700'
              }`}
            >
              {todo.description}
            </span>
          </label>
          <div className="ml-auto flex w-full justify-end gap-2 sm:w-auto sm:gap-1">
            <button
              type="button"
              onClick={() => onStartEditing(todo)}
              aria-label={`Edit ${todo.description}`}
              className="min-h-11 min-w-11 rounded-md px-3 py-2 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900 sm:min-h-9 sm:min-w-0 sm:px-2.5 sm:py-1.5"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => onDelete(todo)}
              aria-label={`Delete ${todo.description}`}
              className="min-h-11 min-w-11 rounded-md px-3 py-2 text-xs font-medium text-red-500 hover:bg-red-50 hover:text-red-700 sm:min-h-9 sm:min-w-0 sm:px-2.5 sm:py-1.5"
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
