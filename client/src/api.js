import axios from 'axios';

// Create a reusable Axios instance
const api = axios.create({
  baseURL: process.env.REACT_APP_API_BASE || 'http://localhost:5000/api/blogs',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10s timeout
});

/**
 * Fetch all blog posts
 * @returns {Promise<Array>} List of blogs
 */
export async function getBlogs() {
  try {
    const response = await api.get('/');
    return response;
  } catch (error) {
    console.error('Error fetching blogs:', error);
    throw error;
  }
}

/**
 * Create a new blog post
 * @param {Object} data - Blog post data
 * @returns {Promise<Object>} Created blog
 */
export async function createBlog(data) {
  try {
    const response = await api.post('/', data);
    return response;
  } catch (error) {
    console.error('Error creating blog:', error);
    throw error;
  }
}

/**
 * Update an existing blog post
 * @param {string} id - Blog ID
 * @param {Object} data - Updated blog data
 * @returns {Promise<Object>} Updated blog
 */
export async function updateBlog(id, data) {
  try {
    const response = await api.put(`/${id}`, data);
    return response;
  } catch (error) {
    console.error(`Error updating blog with ID ${id}:`, error);
    throw error;
  }
}

/**
 * Delete a blog post
 * @param {string} id - Blog ID
 * @returns {Promise<Object>} Deleted blog confirmation
 */
export async function deleteBlog(id) {
  try {
    const response = await api.delete(`/${id}`);
    return response;
  } catch (error) {
    console.error(`Error deleting blog with ID ${id}:`, error);
    throw error;
  }
}
