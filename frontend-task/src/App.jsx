import React, { useEffect, useState } from "react";
import toast, { Toaster } from "react-hot-toast";

const API_URL = "http://localhost:5000/api/manage-tasks/task";

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("All");

  // 📥 Fetch Tasks
  const fetchTasks = async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error("Failed to fetch tasks");
      const data = await res.json();
      setTasks(data);
    } catch (err) {
      setError(err.message);
      toast.error("Failed to load tasks");
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // ➕ Add / ✏️ Update
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    const action = editId ? "Updating" : "Creating";
    const toastId = toast.loading(`${action} task...`);
    setLoading(true);
    try {
      const taskData = { title, description };
      let res;
      if (editId) {
        res = await fetch(`${API_URL}/${editId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(taskData),
        });
      } else {
        res = await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(taskData),
        });
      }

      if (!res.ok) throw new Error("Failed to save task");
      
      setTitle("");
      setDescription("");
      setEditId(null);
      await fetchTasks(true);
      toast.success(editId ? "Task updated successfully!" : "Task created successfully!", { id: toastId });
    } catch (err) {
      setError(err.message);
      toast.error(err.message, { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  // ✏️ Edit
  const handleEdit = (task) => {
    setTitle(task.title);
    setDescription(task.description || "");
    setEditId(task._id);
    window.scrollTo({ top: 0, behavior: "smooth" });
    toast("Editing task mode", { icon: '✏️' });
  };

  // 🗑️ Delete
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;
    
    const toastId = toast.loading("Deleting task...");
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete task");
      await fetchTasks(true);
      toast.success("Task deleted!", { id: toastId });
    } catch (err) {
      setError(err.message);
      toast.error(err.message, { id: toastId });
    }
  };

  // ✅ Toggle Status
  const toggleStatus = async (task) => {
    const newStatus = task.status === "Completed" ? "Pending" : "Completed";
    const toastId = toast.loading(`Marking as ${newStatus.toLowerCase()}...`);
    try {
      const res = await fetch(`${API_URL}/${task._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error("Failed to update status");
      await fetchTasks(true);
      toast.success(`Task ${newStatus.toLowerCase()}!`, { id: toastId });
    } catch (err) {
      setError(err.message);
      toast.error(err.message, { id: toastId });
    }
  };

  const filteredTasks = tasks.filter((task) => {
    if (filter === "All") return true;
    return task.status === filter;
  });

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 selection:bg-indigo-500/30 font-sans">
      <Toaster 
        position="top-right"
        toastOptions={{
          style: {
            background: '#1e293b',
            color: '#fff',
            border: '1px solid rgba(71, 85, 105, 0.5)',
          },
        }}
      />
      {/* Background Decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-500/10 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-500/10 rounded-full blur-[120px]"></div>
      </div>

      <div className="relative max-w-4xl mx-auto py-12 px-6">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <h1 className="text-5xl font-black tracking-tight text-white mb-3">
              Task<span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">Flow</span>
            </h1>
            <p className="text-slate-400 text-lg max-w-md">
              Streamline your productivity with a beautiful, minimal task management experience.
            </p>
          </div>
          <div className="flex items-center gap-3 bg-slate-800/50 backdrop-blur-md p-1.5 rounded-2xl border border-slate-700/50">
            {["All", "Pending", "Completed"].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${
                  filter === f
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/25"
                    : "text-slate-400 hover:text-white hover:bg-slate-700/50"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.5fr] gap-10 items-start">
          {/* Left Column: Form */}
          <div className="lg:sticky lg:top-12">
            <div className="bg-slate-800/40 backdrop-blur-xl rounded-3xl p-8 border border-slate-700/50 shadow-2xl">
              <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <span className="w-2 h-6 bg-indigo-500 rounded-full"></span>
                {editId ? "Edit Task" : "Create New Task"}
              </h2>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-400 ml-1">Title</label>
                  <input
                    type="text"
                    placeholder="What needs to be done?"
                    className="w-full px-5 py-4 bg-slate-900/50 border border-slate-700/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all text-white placeholder:text-slate-600 shadow-inner"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-400 ml-1">Description</label>
                  <textarea
                    placeholder="Add more context..."
                    className="w-full px-5 py-4 bg-slate-900/50 border border-slate-700/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all text-white placeholder:text-slate-600 min-h-[120px] resize-none shadow-inner"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>

                <div className="pt-2 flex flex-col gap-3">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full group relative flex items-center justify-center bg-indigo-600 hover:bg-indigo-500 text-white font-black py-4 px-6 rounded-2xl transition-all duration-300 shadow-lg shadow-indigo-600/20 active:scale-[0.98] disabled:opacity-50"
                  >
                    {loading ? (
                      <span className="flex items-center gap-2">
                        <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Saving...
                      </span>
                    ) : editId ? "Update Task" : "Create Task"}
                  </button>
                  {editId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditId(null);
                        setTitle("");
                        setDescription("");
                      }}
                      className="w-full py-4 px-6 bg-slate-700/30 hover:bg-slate-700/50 text-slate-300 font-bold rounded-2xl transition-all border border-slate-700/50"
                    >
                      Cancel Editing
                    </button>
                  )}
                </div>
              </form>
            </div>
            
            {error && (
              <div className="mt-6 bg-red-500/10 border border-red-500/20 p-4 rounded-2xl flex items-center gap-3 animate-shake">
                <svg className="h-5 w-5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-red-400 text-sm font-medium">{error}</p>
              </div>
            )}
          </div>

          {/* Right Column: Task List */}
          <div className="space-y-6">
            {loading && !tasks.length ? (
              <div className="flex flex-col items-center justify-center py-20 space-y-4">
                <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
                <p className="text-slate-500 font-bold animate-pulse">Loading your tasks...</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredTasks.length === 0 ? (
                  <div className="bg-slate-800/20 border border-dashed border-slate-700/50 rounded-3xl py-20 px-10 text-center">
                    <div className="w-20 h-20 bg-slate-800/50 rounded-full flex items-center justify-center mx-auto mb-6">
                      <svg className="h-10 w-10 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                      </svg>
                    </div>
                    <p className="text-slate-400 text-lg font-bold mb-1">
                      No {filter !== "All" ? filter.toLowerCase() : ""} tasks found
                    </p>
                    <p className="text-slate-600">Start by adding a new task to your flow.</p>
                  </div>
                ) : (
                  filteredTasks.map((task) => (
                    <div
                      key={task._id}
                      className={`group relative overflow-hidden p-6 bg-slate-800/40 backdrop-blur-md rounded-3xl border border-slate-700/50 hover:border-indigo-500/30 transition-all duration-500 shadow-xl hover:shadow-indigo-500/5 ${
                        task.status === "Completed" ? "opacity-75" : ""
                      }`}
                    >
                      {/* Completion Accent */}
                      <div className={`absolute top-0 left-0 bottom-0 w-1.5 transition-all duration-500 ${
                        task.status === "Completed" ? "bg-emerald-500" : "bg-indigo-500"
                      }`} />

                      <div className="flex items-start gap-5">
                        <button
                          onClick={() => toggleStatus(task)}
                          className={`mt-1 flex-shrink-0 w-7 h-7 rounded-xl border-2 transition-all duration-300 flex items-center justify-center ${
                            task.status === "Completed"
                              ? "bg-emerald-500 border-emerald-500"
                              : "border-slate-600 hover:border-indigo-500 group-hover:bg-slate-700/50"
                          }`}
                        >
                          {task.status === "Completed" && (
                            <svg className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                        </button>

                        <div className="flex-1 min-w-0">
                          <h3
                            className={`text-xl font-bold transition-all duration-500 mb-1 truncate ${
                              task.status === "Completed" ? "text-slate-500 line-through" : "text-white"
                            }`}
                          >
                            {task.title}
                          </h3>
                          {task.description && (
                            <p className="text-slate-400 text-sm mb-4 line-clamp-2 group-hover:line-clamp-none transition-all duration-500">
                              {task.description}
                            </p>
                          )}
                          <div className="flex items-center gap-3">
                            <span
                              className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${
                                task.status === "Completed"
                                  ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                  : "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20"
                              }`}
                            >
                              {task.status}
                            </span>
                            <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">
                              {new Date(task.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>

                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-2 group-hover:translate-x-0">
                          <button
                            onClick={() => handleEdit(task)}
                            className="p-3 bg-slate-700/50 hover:bg-amber-500/20 text-slate-400 hover:text-amber-500 rounded-2xl transition-all border border-slate-700/50"
                            title="Edit"
                          >
                            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                            </svg>
                          </button>
                          <button
                            onClick={() => handleDelete(task._id)}
                            className="p-3 bg-slate-700/50 hover:bg-red-500/20 text-slate-400 hover:text-red-500 rounded-2xl transition-all border border-slate-700/50"
                            title="Delete"
                          >
                            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;