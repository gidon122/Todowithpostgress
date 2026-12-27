function AppHeader({ email, onLogout }) {
  return (
    <header className="mb-7 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">
          Stay on track
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">My Lists</h1>
      </div>
      <div className="flex items-center gap-3">
        <span className="max-w-52 truncate text-sm text-slate-500">{email}</span>
        <button
          type="button"
          onClick={onLogout}
          className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          Log Out
        </button>
      </div>
    </header>
  );
}

export default AppHeader;
