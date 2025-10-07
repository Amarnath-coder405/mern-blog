import React, { useEffect, useState, useRef, useCallback } from 'react';
import BlogForm from '../components/BlogForm';
import BlogList from '../components/BlogList';
import { getBlogs, createBlog, updateBlog, deleteBlog } from '../api';
import { toast } from 'react-toastify';
import { FaSun, FaMoon } from 'react-icons/fa';
import './Home.css';

function Home() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingBlog, setEditingBlog] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('darkMode') === 'true';
  });

  // Reference to hero section for scrolling
  const heroRef = useRef(null);

  // Toggle dark mode
  useEffect(() => {
    document.documentElement.classList.toggle('dark-mode', darkMode);
    localStorage.setItem('darkMode', darkMode);
  }, [darkMode]);

  // Fetch blogs from API
  const fetchBlogs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getBlogs();
      const arr = res.data || [];

      const normalized = arr.map(b => ({
        ...b,
        attachments: b.attachments || [],
        comments: b.comments || [],
        likes: b.likes || 0,
        dislikes: b.dislikes || 0,
        createdAt: b.createdAt || new Date().toISOString(),
      }));

      setBlogs(normalized);
    } catch (err) {
      console.error('Error fetching blogs:', err);
      toast.error('Unable to fetch blogs');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBlogs();
  }, [fetchBlogs]);

  // Handlers
  const handleCreate = async (data) => {
    try {
      const res = await createBlog(data);
      toast.success('Post created');
      // Optionally, prepend new post to state rather than refetch all
      setBlogs(prev => [res.data, ...prev]);
    } catch (err) {
      console.error('Create error:', err);
      toast.error('Failed to create post');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;
    try {
      await deleteBlog(id);
      toast.success('Deleted');
      setBlogs(prev => prev.filter(b => b._id !== id));
    } catch (err) {
      console.error('Delete error:', err);
      toast.error('Failed to delete');
    }
  };

  const openEdit = (blog) => {
    setEditingBlog(blog);
    setModalOpen(true);
  };

  const handleEdit = async (id, data) => {
    try {
      const res = await updateBlog(id, data);
      toast.success('Updated');
      setModalOpen(false);
      setBlogs(prev => prev.map(b => (b._id === id ? res.data : b)));
    } catch (err) {
      console.error('Update error:', err);
      toast.error('Failed to update');
    }
  };

  // Debounce search input
  const [debouncedSearch, setDebouncedSearch] = useState(searchTerm);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  // Filtered blogs
  const filtered = blogs.filter(b =>
    b.title.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
    b.content.toLowerCase().includes(debouncedSearch.toLowerCase())
  );

  const scrollToPosts = () => {
    if (heroRef.current) {
      heroRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="home-root">
      <header className="header fade-in">
        <div className="logo">MyBlog</div>
        <nav>
          <a href="/">Home</a>
          <a href="/">About</a>
          <a href="/">Blog</a>
          <a href="/">Contact</a>
          <a href="/">Categories</a>
        </nav>
        <button className="consult-btn">Free Consultation</button>
        <button
          className="icon-btn theme-toggle-btn"
          onClick={() => setDarkMode(dm => !dm)}
          aria-label="Toggle light / dark mode"
        >
          {darkMode ? <FaSun size={20} /> : <FaMoon size={20} />}
        </button>
      </header>

      <div className="hero-section" ref={heroRef}>
        <div className="hero-overlay"></div>
        <div className="hero-content fade-in">
          <h1 className="hero-title">Welcome to MyBlog</h1>
          <p className="hero-subtitle">Insights, stories, and ideas to inspire you.</p>
          <button className="hero-cta" onClick={scrollToPosts}>
            View Posts
          </button>
        </div>
      </div>

      <main className="container fade-in">
        <div className="top-section">
          <input
            type="search"
            className="search-box"
            placeholder="Search posts..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            aria-label="Search posts"
          />
        </div>

        <section className="create-section">
          {modalOpen && editingBlog ? (
            <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
              <div className="modal-content" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true">
                <h2>Edit Post</h2>
                <BlogForm
                  initialData={editingBlog}
                  onSubmit={data => handleEdit(editingBlog._id, data)}
                  onCancel={() => setModalOpen(false)}
                />
              </div>
            </div>
          ) : (
            <>
              <h2>Create a New Post</h2>
              <BlogForm onSubmit={handleCreate} />
            </>
          )}
        </section>

        {loading ? (
          <div className="loading">Loading posts...</div>
        ) : (
          <BlogList
            blogs={filtered}
            onDelete={handleDelete}
            onEditOpen={openEdit}
          />
        )}
      </main>

      <footer className="footer fade-in">
        &copy; {new Date().getFullYear()} MyBlog. Crafted by Amar
        <br />
        <a href="/">MyBlog</a>
      </footer>
    </div>
  );
}

export default Home;
