import { useEffect, useState } from "react";
import axios from "axios";
import {
  MdDeleteOutline,
  MdModeEditOutline,
  MdOutlineDone,
} from "react-icons/md";
import { IoClose, IoClipboardOutline } from "react-icons/io5";

function App() {
  const [newTodo, setNewTodo] = useState("");
  const [todos, setTodos] = useState([]);
  const [editingTodo, setEditingTodo] = useState(null);
  const [editedText, setEditedText] = useState("");

  const addTodo = async (e) => {
    e.preventDefault();
    if (!newTodo.trim()) return;

    try {
      const response = await axios.post("/api/todos", { text: newTodo });
      setTodos([...todos, response.data]); // response.data should contain {_id, text}
      setNewTodo("");
    } catch (error) {
      console.error("Error adding todo:", error);
    }
  };

  const fetchTodos = async () => {
    try {
      const response = await axios.get("/api/todos");
      setTodos(response.data); // response.data should be an array of todos
    } catch (error) {
      console.error("Error fetching todos:", error);
    }
  };

  // Fetch todos on component mount
  useEffect(() => {
    fetchTodos();
  }, []);

  const startEditing = (todo) => {
    setEditingTodo(todo._id);
    setEditedText(todo.text);
  };

  const saveEdit = async (id) => {
    try {
      const response = await axios.patch(`/api/todos/${id}`, {
        text: editedText,
      });
      setTodos(todos.map((todo) => (todo._id === id ? response.data : todo)));
      setEditingTodo(null);
    } catch (error) {
      console.log("Error updating todo:", error);
    }
  };

  const deleteTodo = async (id) => {
    try {
      await axios.delete(`/api/todos/${id}`);
      setTodos(todos.filter((todo) => todo._id !== id));
    } catch (error) {
      console.log("Error deleting todo:", error);
    }
  };
  const toggleTodo = async (id) => {
    try {
      const todo = todos.find((t) => t._id === id);
      const response = await axios.patch(`/api/todos/${id}`, {
        completed: !todo.completed,
      });
      setTodos(todos.map((t) => (t._id === id ? response.data : t)));
    } catch (error) {
      console.log("Error toggline todo:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white shadow-lg rounded-xl w-full max-w-md p-6">
        <h1 className="text-3xl font-semibold text-center text-gray-800 mb-6">
          Task Manager
        </h1>

        <form onSubmit={addTodo} className="flex gap-2">
          <input
            type="text"
            value={newTodo}
            onChange={(e) => setNewTodo(e.target.value)}
            placeholder="What needs to be done?"
            required
            className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent"
          />
          <button
            type="submit"
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-all duration-200"
          >
            Add
          </button>
        </form>

        {todos.length === 0 ? (
          <div></div>
        ) : (
          <div className="mt-6 space-y-3">
            {todos.map((todo) => (
              <div
                key={todo._id}
                className="flex items-center justify-between bg-white border border-gray-200 rounded-lg px-4 py-3 shadow-sm hover:shadow-md transition-all duration-200"
              >
                {editingTodo === todo._id ? (
                  <div className="flex items-center gap-2 w-full">
                    <input
                      type="text"
                      value={editedText}
                      onChange={(e) => setEditedText(e.target.value)}
                      className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                    />
                    <button onClick={() => saveEdit(todo._id)}>
                      <MdOutlineDone className="w-6 h-6 text-green-600" />
                    </button>
                    <button  onClick={() => setEditingTodo(null)}>
                      <IoClose className="w-6 h-6 text-red-600" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between w-full gap-3 overflow-hidden">
                    <button
                       onClick={() => toggleTodo(todo._id)}
                       className="p-2 rounded-full hover:bg-green-100 transition">
                      {todo.completed ? (
                        <MdOutlineDone className="w-5 h-5 text-green-600" />
                      ) : (
                        <IoClipboardOutline className="w-5 h-5 text-gray-400" />
                      )}
                    </button>

                    <p className={`flex-1 text-gray-800 font-medium ${todo.completed ? 'line-through text-gray-400' : ''} truncate`}>
                      {todo.text}
                    </p>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => startEditing(todo)}
                        className="p-2 rounded-full hover:bg-indigo-100 text-indigo-600 transition"
                      >
                        <MdModeEditOutline className="w-5 h-5" />
                      </button>

                      <button 
                        onClick={() => deleteTodo(todo._id)}
                        className="p-2 rounded-full hover:bg-red-100 text-red-500 transition">
                        <MdDeleteOutline className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
