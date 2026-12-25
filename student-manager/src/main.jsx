import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

async function api(path, options) {
  const res = await fetch("/api/students" + path, options);
  if (res.status === 204) return;
  const data = await res.json();
  if (!res.ok) throw Error(data.error || "Request failed.");
  return data;
}

function App() {
  const [rows, setRows] = useState([]);
  const [query, setQuery] = useState("");
  const [version, refresh] = useState(0);
  const [status, setStatus] = useState("Loading…");
  const [editor, setEditor] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const dialog = useRef(null);
  const deleting = editor?.action === "Delete";
  const row = editor?.row;

  useEffect(() => {
    let current = true;
    setStatus("Loading…");
    const timer = setTimeout(async () => {
      try {
        const results = await api("?q=" + encodeURIComponent(query));
        if (current) {
          setRows(results);
          setStatus("");
        }
      } catch (e) {
        if (current) setStatus(e.message);
      }
    }, 150);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [query, version]);

  useEffect(() => {
    if (editor) dialog.current.showModal();
  }, [editor]);
  function open(action, row = {}) {
    setError("");
    setNotice("");
    setEditor({ action, row });
  }
  async function save(event) {
    event.preventDefault();
    if (busy) return;
    const data = Object.fromEntries(new FormData(event.currentTarget));
    data.year = Number(data.year);
    setBusy(true);
    setError("");
    try {
      await api(
        row.id ? "/" + row.id : "",
        deleting
          ? { method: "DELETE" }
          : {
              method: row.id ? "PUT" : "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(data),
            },
      );
      setNotice(
        deleting
          ? "Student deleted."
          : row.id
            ? "Changes saved."
            : "Student added.",
      );
      setEditor(null);
      setQuery("");
      refresh((v) => v + 1);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <header>
        <div className="wrap brand">
          <svg width="34" height="34" viewBox="0 0 36 36" aria-hidden="true">
            <rect width="36" height="36" rx="9" fill="#4844bd" />
            <path
              d="M7 11q5-2 11 1 6-3 11-1v14q-5-2-11 1-6-3-11-1zM18 12v14"
              fill="none"
              stroke="white"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>
          Classbook
        </div>
      </header>
      <main className="wrap">
        <div className="line">
          <h1>Students</h1>
          <button className="primary" onClick={() => open("Add")}>
            + Add student
          </button>
        </div>
        <div role="status">{notice}</div>
        <section>
          <div className="line tools">
            <input
              type="search"
              aria-label="Search students"
              placeholder="Search by name, roll no., email or course"
              value={query}
              maxLength={160}
              onChange={(e) => {
                setQuery(e.target.value);
                setNotice("");
              }}
            />
            {!status && (
              <span>
                {rows.length} {rows.length === 1 ? "student" : "students"}
              </span>
            )}
          </div>
          {status ? (
            <p>
              {status}{" "}
              {status !== "Loading…" && (
                <button onClick={() => refresh((v) => v + 1)}>Retry</button>
              )}
            </p>
          ) : !rows.length ? (
            <p>
              {query
                ? "No matching students."
                : "No students yet. Add a student to get started."}
            </p>
          ) : (
            <div className="scroll">
              <table>
                <thead>
                  <tr>
                    {["Student", "Roll no.", "Course", "Year", "Actions"].map(
                      (h) => (
                        <th key={h}>{h}</th>
                      ),
                    )}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((s) => (
                    <tr key={s.id}>
                      <td>
                        <div className="person">
                          <b aria-hidden="true">{s.name[0].toUpperCase()}</b>
                          <div>
                            <strong>{s.name}</strong>
                            <small>{s.email}</small>
                          </div>
                        </div>
                      </td>
                      <td>{s.roll}</td>
                      <td>{s.course}</td>
                      <td>{s.year}</td>
                      <td>
                        <button onClick={() => open("Edit", s)}>Edit</button>
                        <button
                          className="danger"
                          onClick={() => open("Delete", s)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
      {editor && (
        <dialog
          ref={dialog}
          onCancel={(e) => {
            e.preventDefault();
            if (!busy) setEditor(null);
          }}
        >
          <form onSubmit={save}>
            <h2>
              {editor.action} student{deleting ? "?" : ""}
            </h2>
            {deleting ? (
              <div>
                Delete {row.name} ({row.roll}) permanently? This cannot be
                undone.
              </div>
            ) : (
              <>
                <label>
                  Full name
                  <input
                    required
                    name="name"
                    maxLength={100}
                    defaultValue={row.name}
                  />
                </label>
                <label>
                  Roll number
                  <input
                    required
                    name="roll"
                    maxLength={24}
                    defaultValue={row.roll}
                  />
                </label>
                <label>
                  Email address
                  <input
                    required
                    type="email"
                    name="email"
                    maxLength={160}
                    defaultValue={row.email}
                  />
                </label>
                <label>
                  Course
                  <input
                    required
                    name="course"
                    maxLength={80}
                    defaultValue={row.course}
                  />
                </label>
                <label>
                  Year
                  <select name="year" defaultValue={row.year || 1}>
                    {[1, 2, 3, 4, 5, 6].map((y) => (
                      <option key={y}>{y}</option>
                    ))}
                  </select>
                </label>
              </>
            )}
            {error && <div role="alert">{error}</div>}
            <footer>
              <button
                type="button"
                disabled={busy}
                onClick={() => setEditor(null)}
              >
                Cancel
              </button>
              <button
                disabled={busy}
                className={deleting ? "remove" : "primary"}
              >
                {busy
                  ? "Please wait…"
                  : deleting
                    ? "Delete student"
                    : row.id
                      ? "Save changes"
                      : "Save student"}
              </button>
            </footer>
          </form>
        </dialog>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
