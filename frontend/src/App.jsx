import { useEffect, useState } from 'react';
import AuthScreen from './components/AuthScreen.jsx';
import AppHeader from './components/AppHeader.jsx';
import ListsSidebar from './components/ListsSidebar.jsx';
import TodoPanel from './components/TodoPanel.jsx';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [loadingAuth, setLoadingAuth] = useState(!!localStorage.getItem('token'));

  const [lists, setLists] = useState([]);
  const [selectedListId, setSelectedListId] = useState(null);
  const [newListName, setNewListName] = useState('');
  const [editingListId, setEditingListId] = useState(null);
  const [editingListName, setEditingListName] = useState('');

  const [todos, setTodos] = useState([]);
  const [newTodoText, setNewTodoText] = useState('');
  const [editingTodoId, setEditingTodoId] = useState(null);
  const [editingTodoText, setEditingTodoText] = useState('');
  const [appError, setAppError] = useState('');

  const authHeaders = () => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  });

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken('');
    setUser(null);
    setLists([]);
    setSelectedListId(null);
    setTodos([]);
    setAppError('');
  };

  useEffect(() => {
    if (!token) {
      setLoadingAuth(false);
      return;
    }

    fetch(`${API_BASE}/auth/me`, { headers: authHeaders() })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        setUser(data);
        setLoadingAuth(false);
      })
      .catch(() => {
        handleLogout();
        setLoadingAuth(false);
      });
  }, [token]);

  const fetchLists = async () => {
    try {
      const res = await fetch(`${API_BASE}/lists`, { headers: authHeaders() });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load lists');
      setLists(data);
      if (data.length > 0 && !data.some((list) => list.id === selectedListId)) {
        setSelectedListId(data[0].id);
      } else if (data.length === 0) {
        setSelectedListId(null);
      }
    } catch (err) {
      setAppError(err.message);
    }
  };

  useEffect(() => {
    if (user) fetchLists();
  }, [user]);

  const fetchTodos = async (listId) => {
    if (!listId) {
      setTodos([]);
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/lists/${listId}/todos`, {
        headers: authHeaders(),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load items');
      setTodos(data);
    } catch (err) {
      setAppError(err.message);
    }
  };

  useEffect(() => {
    if (user && selectedListId) fetchTodos(selectedListId);
    else setTodos([]);
  }, [user, selectedListId]);

  const handleAuthSubmit = async (event) => {
    event.preventDefault();
    setAuthError('');
    if (!email.trim() || !password.trim()) {
      setAuthError('Email and password are required.');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/auth/${authMode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Authentication failed');
        return;
      }
      localStorage.setItem('token', data.token);
      setToken(data.token);
      setUser(data.user);
      setEmail('');
      setPassword('');
    } catch {
      setAuthError('Network error. Is the backend running?');
    }
  };

  const handleCreateList = async (event) => {
    event.preventDefault();
    setAppError('');
    if (!newListName.trim()) {
      setAppError('Please enter a list name.');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/lists`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ name: newListName }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setLists([...lists, data]);
      setSelectedListId(data.id);
      setNewListName('');
    } catch (err) {
      setAppError(err.message);
    }
  };

  const handleRenameList = async (id) => {
    if (!editingListName.trim()) return;
    try {
      const res = await fetch(`${API_BASE}/lists/${id}`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify({ name: editingListName }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setLists(lists.map((list) => (list.id === id ? { ...list, name: data.name } : list)));
      setEditingListId(null);
      setEditingListName('');
    } catch (err) {
      setAppError(err.message);
    }
  };

  const handleDeleteList = async (list) => {
    if (!window.confirm(`Delete "${list.name}" and all its items?`)) return;
    try {
      const res = await fetch(`${API_BASE}/lists/${list.id}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      if (!res.ok) throw new Error('Failed to delete list');
      const remaining = lists.filter((item) => item.id !== list.id);
      setLists(remaining);
      if (selectedListId === list.id) {
        setSelectedListId(remaining.length > 0 ? remaining[0].id : null);
      }
    } catch (err) {
      setAppError(err.message);
    }
  };

  const handleAddTodo = async (event) => {
    event.preventDefault();
    setAppError('');
    if (!newTodoText.trim() || !selectedListId) return;

    try {
      const res = await fetch(`${API_BASE}/lists/${selectedListId}/todos`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ description: newTodoText }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setTodos([...todos, data]);
      setLists(
        lists.map((list) =>
          list.id === selectedListId ? { ...list, open_count: list.open_count + 1 } : list
        )
      );
      setNewTodoText('');
    } catch (err) {
      setAppError(err.message);
    }
  };

  const handleToggleTodo = async (todo) => {
    try {
      const nextCompleted = !todo.completed;
      const res = await fetch(`${API_BASE}/todos/${todo.id}`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify({
          description: todo.description,
          completed: nextCompleted,
        }),
      });
      const updated = await res.json();
      if (!res.ok) throw new Error(updated.error);
      setTodos(
        todos
          .map((item) => (item.id === todo.id ? updated : item))
          .sort((a, b) => Number(a.completed) - Number(b.completed) || a.id - b.id)
      );
      setLists(
        lists.map((list) =>
          list.id === selectedListId
            ? { ...list, open_count: list.open_count + (nextCompleted ? -1 : 1) }
            : list
        )
      );
    } catch (err) {
      setAppError(err.message);
    }
  };

  const handleSaveTodoEdit = async (todo) => {
    if (!editingTodoText.trim()) return;
    try {
      const res = await fetch(`${API_BASE}/todos/${todo.id}`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify({
          description: editingTodoText,
          completed: todo.completed,
        }),
      });
      const updated = await res.json();
      if (!res.ok) throw new Error(updated.error);
      setTodos(todos.map((item) => (item.id === todo.id ? updated : item)));
      setEditingTodoId(null);
      setEditingTodoText('');
    } catch (err) {
      setAppError(err.message);
    }
  };

  const handleDeleteTodo = async (todo) => {
    try {
      const res = await fetch(`${API_BASE}/todos/${todo.id}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      if (!res.ok) throw new Error('Failed to delete item');
      setTodos(todos.filter((item) => item.id !== todo.id));
      if (!todo.completed) {
        setLists(
          lists.map((list) =>
            list.id === selectedListId
              ? { ...list, open_count: Math.max(0, list.open_count - 1) }
              : list
          )
        );
      }
    } catch (err) {
      setAppError(err.message);
    }
  };

  if (loadingAuth) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-50 text-sm text-slate-500">
        Loading...
      </main>
    );
  }

  if (!user) {
    return (
      <AuthScreen
        mode={authMode}
        onModeChange={(mode) => {
          setAuthMode(mode);
          setAuthError('');
        }}
        email={email}
        onEmailChange={setEmail}
        password={password}
        onPasswordChange={setPassword}
        error={authError}
        onSubmit={handleAuthSubmit}
      />
    );
  }

  const activeList = lists.find((list) => list.id === selectedListId);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        <AppHeader email={user.email} onLogout={handleLogout} />

        {appError && (
          <div
            className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            role="alert"
          >
            {appError}
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-[minmax(240px,0.8fr)_minmax(0,1.6fr)]">
          <ListsSidebar
            lists={lists}
            selectedListId={selectedListId}
            onSelectList={setSelectedListId}
            newListName={newListName}
            onNewListNameChange={setNewListName}
            onCreateList={handleCreateList}
            editingListId={editingListId}
            editingListName={editingListName}
            onEditingListNameChange={setEditingListName}
            onStartEditing={(list) => {
              setEditingListId(list.id);
              setEditingListName(list.name);
            }}
            onCancelEditing={() => setEditingListId(null)}
            onRenameList={handleRenameList}
            onDeleteList={handleDeleteList}
          />

          <TodoPanel
            list={activeList}
            todos={todos}
            newTodoText={newTodoText}
            onNewTodoTextChange={setNewTodoText}
            onAddTodo={handleAddTodo}
            editingTodoId={editingTodoId}
            editingTodoText={editingTodoText}
            onEditingTodoTextChange={setEditingTodoText}
            onStartEditing={(todo) => {
              setEditingTodoId(todo.id);
              setEditingTodoText(todo.description);
            }}
            onCancelEditing={() => setEditingTodoId(null)}
            onSaveTodoEdit={handleSaveTodoEdit}
            onToggleTodo={handleToggleTodo}
            onDeleteTodo={handleDeleteTodo}
          />
        </div>
      </div>
    </div>
  );
}

export default App;
