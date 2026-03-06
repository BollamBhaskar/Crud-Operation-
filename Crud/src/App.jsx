import React, { useEffect, useState } from "react";
import { Toaster, toast } from "react-hot-toast";
import { FaHeart, FaTrash, FaEdit } from "react-icons/fa";
import "./App.css";

const API = "https://698d5dffb79d1c928ed51ba9.mockapi.io/data";

const App = () => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [data, setData] = useState([]);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null); // id of blog being edited

  const newBlog = {
    BlogTitle: title,
    BlogDescription: description,
    BlogImage: image,
    author: "Bhaskar",
    date: new Date().toLocaleDateString(),
    likes: 0
  };

  // CREATE OR UPDATE BLOG
  async function handleSubmit() {
    if (!title || !description || !image) {
      toast.error("Please fill all fields");
      return;
    }

    if (editing) {
      // UPDATE BLOG
      const res = await fetch(`${API}/${editing}`, {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          BlogTitle: title,
          BlogDescription: description,
          BlogImage: image
        })
      });

      if (res.ok) {
        toast.success("Blog Updated ✨");
        setEditing(null);
        setTitle("");
        setDescription("");
        setImage("");
        fetchData();
      }
    } else {
      // CREATE BLOG
      const res = await fetch(API, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(newBlog)
      });

      if (res.ok) {
        toast.success("Blog Published 🚀");
        setTitle("");
        setDescription("");
        setImage("");
        fetchData();
      }
    }
  }

  // FETCH DATA
  async function fetchData() {
    const res = await fetch(API);
    const json = await res.json();
    setData(json.reverse());
  }

  useEffect(() => {
    fetchData();
  }, []);

  // DELETE BLOG
  async function deleteBlog(item) {
    await fetch(`${API}/${item.id}`, { method: "DELETE" });
    toast.success("Blog Deleted 🗑");
    fetchData();
  }

  // LIKE BLOG
  async function likeBlog(item) {
    await fetch(`${API}/${item.id}`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ likes: item.likes + 1 })
    });
    fetchData();
  }

  // EDIT BLOG
  function editBlog(item) {
    setEditing(item.id);
    setTitle(item.BlogTitle);
    setDescription(item.BlogDescription);
    setImage(item.BlogImage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const filteredBlogs = data.filter((blog) =>
    blog.BlogTitle.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="app">
      <Toaster />

      {/* HERO */}
      <div className="hero">
        <h1>📰 My Blogger</h1>
        <p>Share your thoughts with the world</p>
      </div>

      {/* SEARCH */}
      <input
        className="search"
        placeholder="Search blogs..."
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* CREATE / EDIT FORM */}
      <div className="form">
        <input
          placeholder="Blog Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          placeholder="Image URL"
          value={image}
          onChange={(e) => setImage(e.target.value)}
        />
        <textarea
          placeholder="Write your blog..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <button onClick={handleSubmit}>
          {editing ? "Update Blog" : "Publish Blog"}
        </button>
      </div>

      {/* BLOG LIST */}
      <div className="blogContainer">
        {filteredBlogs.map((item) => (
          <div key={item.id} className="blogCard">
            <img src={item.BlogImage} alt="blog" />
            <div className="blogContent">
              <h2>{item.BlogTitle}</h2>
              <p>
                {item.BlogDescription.length > 120
                  ? item.BlogDescription.substring(0, 120) + "..."
                  : item.BlogDescription}
              </p>
              <button className="readBtn">Read More</button>
              <div className="meta">
                <span>✍ {item.author}</span>
                <span>📅 {item.date}</span>
              </div>
              <div className="actions">
                <button onClick={() => likeBlog(item)}>
                  <FaHeart /> {item.likes}
                </button>
                <button onClick={() => editBlog(item)}>
                  <FaEdit /> Edit
                </button>
                <button onClick={() => deleteBlog(item)}>
                  <FaTrash /> Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default App;