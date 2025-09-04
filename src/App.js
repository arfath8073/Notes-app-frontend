import { useEffect, useState } from "react";

const API_URL = "http://localhost:8080/api/notes";

function App() {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [editingNoteId, setEditingNoteId] = useState(null);

  // Fetch notes from Spring Boot
  const fetchNotes = () => {
    fetch("http://localhost:8080/api/notes")
      .then(res => res.json())
      .then(data => setNotes(Array.isArray(data) ? data : []))
      .catch(err => console.error(err));
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  // Add or Update Note
  const saveNote = async () => {
    if (!title.trim() || !content.trim()) return;

    const noteData = { title, content };

    try {
      if (editingNoteId) {
        // Update note
        const res = await fetch(`${API_URL}/${editingNoteId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(noteData),
        });
        const updatedNote = await res.json();
        setNotes(notes.map(n => (n.id === editingNoteId ? updatedNote : n)));
        setEditingNoteId(null);
      } else {
        // Add note
        const res = await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(noteData),
        });
        const newNote = await res.json();
        setNotes([...notes, newNote]);
      }
      setTitle("");
      setContent("");
    } catch (err) {
      console.error(err);
    }
  };

  // Delete note
  const deleteNote = async (id) => {
    try {
      await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      setNotes(notes.filter(n => n.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  // Edit note
  const editNote = (note) => {
    setTitle(note.title);
    setContent(note.content);
    setEditingNoteId(note.id);
  };

  return (
    <div style={{ padding: 20, maxWidth: 600, margin: "auto" }}>
      <h1>📝 Notes App</h1>

      <input
        placeholder="Title"
        value={title}
        onChange={e => setTitle(e.target.value)}
        style={{ width: "100%", marginBottom: 10, padding: 8 }}
      />

      <textarea
        placeholder="Content"
        value={content}
        onChange={e => setContent(e.target.value)}
        style={{ width: "100%", marginBottom: 10, padding: 8 }}
      />

      <button onClick={saveNote} style={{ marginBottom: 20 }}>
        {editingNoteId ? "✏️ Update Note" : "➕ Add Note"}
      </button>

      <ul style={{ listStyle: "none", padding: 0 }}>
        {notes.length === 0 && <li>No notes found</li>}
        {notes.map(note => (
          <li key={note.id} style={{ border: "1px solid #ccc", padding: 10, marginBottom: 10 }}>
            <h3>{note.title}</h3>
            <p>{note.content}</p>

            <button onClick={() => editNote(note)}>✏️ Edit</button>{" "}
            <button onClick={() => deleteNote(note.id)}>🗑️ Delete</button>
            <br />
            {note.shareId && (
              <a
                href={`http://localhost:8081/api/notes/share/${note.shareId}`}
                target="_blank"
                rel="noreferrer"
              >
                🔗 Share Link
              </a>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
