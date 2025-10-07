import React, { memo } from 'react';
import PropTypes from 'prop-types';
import BlogItem from './BlogItem';
import './BlogList.css';

function BlogList({ blogs, onDelete, onEditOpen }) {
  if (!blogs.length) {
    return <p className="blog-list__empty">No posts available.</p>;
  }

  return (
    <section className="blog-list">
      {blogs.map((blog) => (
        <BlogItem
          key={blog._id}
          blog={blog}
          onDelete={onDelete}
          onEditOpen={onEditOpen}
        />
      ))}
    </section>
  );
}

// ✅ Prop Types
BlogList.propTypes = {
  blogs: PropTypes.arrayOf(PropTypes.object).isRequired,
  onDelete: PropTypes.func.isRequired,
  onEditOpen: PropTypes.func.isRequired,
};

export default memo(BlogList);
