function ListsSidebar({
  lists,
  selectedListId,
  onSelectList,
  newListName,
  onNewListNameChange,
  onCreateList,
  editingListId,
  editingListName,
  onEditingListNameChange,
  onStartEditing,
  onCancelEditing,
  onRenameList,
  onDeleteList,
}) {
  return (
    <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-4">
        <h2 className="font-semibold text-slate-900">Your lists</h2>
        <p className="mt-1 text-sm text-slate-500">Organize tasks by project or priority.</p>
      </div>

      <form onSubmit={onCreateList} className="mb-5 flex gap-2">
        <input
          type="text"
          value={newListName}
          onChange={(event) => onNewListNameChange(event.target.value)}
          placeholder="New list name..."
          aria-label="New list name"
          className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
        />
        <button
          type="submit"
          className="rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          Add
        </button>
      </form>

      {lists.length === 0 ? (
        <p className="rounded-lg bg-slate-50 px-3 py-4 text-sm text-slate-500">
          No lists yet. Create one above!
        </p>
      ) : (
        <ul className="space-y-2">
          {lists.map((list) => {
            const isSelected = list.id === selectedListId;

            return (
              <li
                key={list.id}
                className={`rounded-xl border p-3 transition ${
                  isSelected
                    ? 'border-blue-200 bg-blue-50'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                {editingListId === list.id ? (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={editingListName}
                      onChange={(event) => onEditingListNameChange(event.target.value)}
                      aria-label={`Rename ${list.name}`}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => onRenameList(list.id)}
                        className="rounded-md bg-blue-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={onCancelEditing}
                        className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectList(list.id)}
                      className="flex min-w-0 flex-1 items-center justify-between gap-2 text-left"
                    >
                      <span
                        className={`truncate text-sm ${isSelected ? 'font-semibold text-blue-900' : 'font-medium text-slate-700'}`}
                      >
                        {list.name}
                      </span>
                      <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500">
                        {list.open_count} open
                      </span>
                    </button>
                    <div className="flex shrink-0 gap-1">
                      <button
                        type="button"
                        onClick={() => onStartEditing(list)}
                        aria-label={`Rename ${list.name}`}
                        className="rounded-md px-2 py-1 text-xs font-medium text-slate-500 hover:bg-white hover:text-slate-900"
                      >
                        Rename
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteList(list)}
                        aria-label={`Delete ${list.name}`}
                        className="rounded-md px-2 py-1 text-xs font-medium text-red-500 hover:bg-red-50 hover:text-red-700"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </aside>
  );
}

export default ListsSidebar;
