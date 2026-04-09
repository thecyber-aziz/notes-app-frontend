import { useState, useEffect } from 'react';
import './App.css';

function App() {
  // State for notes list
  const [notes, setNotes] = useState([]);
  // State for form inputs
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  // State for loading and errors
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  // State for editing
  const [editingId, setEditingId] = useState(null);
  // Backend URL
  const API_URL = 'http://localhost:5000/api/notes';

  // ===== FETCH NOTES =====
  // Load all notes when component mounts
  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    try {
      setLoading(true);
      const response = await fetch(API_URL);
      const data = await response.json();

      if (data.success) {
        setNotes(data.data);
        setError('');
      } else {
        setError('Failed to load notes');
      }
    } catch (err) {
      setError('Error connecting to backend: ' + err.message);
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  // ===== CREATE NOTE =====
  const handleCreate = async (e) => {
    e.preventDefault();

    if (!title.trim() || !content.trim()) {
      setError('Title and content are required!');
      return;
    }

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ title, content })
      });

      const data = await response.json();

      if (data.success) {
        setNotes([...notes, data.data]);
        setTitle('');
        setContent('');
        setError('');
      }
    } catch (err) {
      setError('Error creating note: ' + err.message);
    }
  };

  // ===== UPDATE NOTE =====
  const handleUpdate = async (e) => {
    e.preventDefault();

    if (!title.trim() || !content.trim()) {
      setError('Title and content are required!');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${editingId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ title, content })
      });

      const data = await response.json();

      if (data.success) {
        setNotes(notes.map(note => note._id === editingId ? data.data : note));
        setTitle('');
        setContent('');
        setEditingId(null);
        setError('');
      }
    } catch (err) {
      setError('Error updating note: ' + err.message);
    }
  };

  // ===== DELETE NOTE =====
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this note?')) {
      try {
        const response = await fetch(`${API_URL}/${id}`, {
          method: 'DELETE'
        });

        const data = await response.json();

        if (data.success) {
          setNotes(notes.filter(note => note._id !== id));
          setError('');
        }
      } catch (err) {
        setError('Error deleting note: ' + err.message);
      }
    }
  };

  // ===== EDIT NOTE =====
  const handleEdit = (note) => {
    setTitle(note.title);
    setContent(note.content);
    setEditingId(note._id);
  };

  // ===== CANCEL EDIT =====
  const handleCancel = () => {
    setTitle('');
    setContent('');
    setEditingId(null);
  };

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <h1>✨ NotesHub</h1>
        <p>Your creative space for ideas and inspiration</p>
      </header>

      {/* Main Container */}
      <div className="container">
        {/* Left: Create/Edit Form */}
        <div className="form-section">
          <h2>{editingId ? '✏️ Edit Your Note' : '📝 Create New Note'}</h2>

          {error && <div className="error-message">⚠️ {error}</div>}

          <form onSubmit={editingId ? handleUpdate : handleCreate} className="form">
            <input
              type="text"
              placeholder="What's your note about? ✨"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="input-title"
            />

            <textarea
              placeholder="Write your thoughts here... 💭"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="input-content"
              rows="6"
            />

            <div className="button-group">
              <button type="submit" className="btn btn-primary">
                {editingId ? '💾 Update Note' : '🚀 Create Note'}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={handleCancel}
                  className="btn btn-secondary"
                >
                  ❌ Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Right: Notes List */}
        <div className="notes-section">
          <h2>📚 Your Notes {notes.length > 0 && `(${notes.length})`}</h2>

          {loading && <p className="loading">⏳ Loading your notes...</p>}

          {!loading && notes.length === 0 && (
            <p className="empty-message">
              No notes yet. Create your first note and let creativity flow! 🌟
            </p>
          )}

          <div className="notes-list">
            {notes.map((note) => (
              <div key={note._id} className="note-card">
                <div className="note-header">
                  <h3>{note.title}</h3>
                  <div className="note-actions">
                    <button
                      onClick={() => handleEdit(note)}
                      className="btn-icon btn-edit"
                      title="Edit note"
                    >
                      ✏️
                    </button>
                    <button
                      onClick={() => handleDelete(note._id)}
                      className="btn-icon btn-delete"
                      title="Delete note"
                    >
                      🗑️
                    </button>
                  </div>
                </div>

                <p className="note-content">{note.content}</p>

                <div className="note-footer">
                  <small>
                    Created: {new Date(note.createdAt).toLocaleDateString()}
                  </small>
                  {note.updatedAt !== note.createdAt && (
                    <small className="updated">
                      Updated: {new Date(note.updatedAt).toLocaleDateString()}
                    </small>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
