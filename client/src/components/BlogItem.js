import React, { useState, memo } from 'react';
import PropTypes from 'prop-types';
import {
  FaEdit,
  FaTrash,
  FaThumbsUp,
  FaThumbsDown,
  FaReply,
} from 'react-icons/fa';
import './BlogItem.css';

const BlogItem = ({ blog, onDelete, onEditOpen }) => {
  const [likes, setLikes] = useState(blog.likes || 0);
  const [dislikes, setDislikes] = useState(blog.dislikes || 0);
  const [comments, setComments] = useState(blog.comments || []);
  const [commentName, setCommentName] = useState('');
  const [commentText, setCommentText] = useState('');
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState('');

  const handleLike = () => setLikes(prev => prev + 1);
  const handleDislike = () => setDislikes(prev => prev + 1);

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (!commentName.trim() || !commentText.trim()) return;

    const newComment = {
      id: Date.now(),
      name: commentName.trim(),
      text: commentText.trim(),
      replies: [],
      timestamp: new Date().toISOString(),
    };

    setComments(prev => [...prev, newComment]);
    setCommentName('');
    setCommentText('');
  };

  const handleReplySubmit = (e, commentId) => {
    e.preventDefault();
    if (!replyText.trim()) return;

    setComments(prev =>
      prev.map(comment => {
        if (comment.id === commentId) {
          const newReply = {
            id: Date.now(),
            name: 'Anonymous',
            text: replyText.trim(),
            timestamp: new Date().toISOString(),
          };
          return {
            ...comment,
            replies: [...(comment.replies || []), newReply],
          };
        }
        return comment;
      })
    );

    setReplyingTo(null);
    setReplyText('');
  };

  const formatDateTime = (iso) => {
    const dt = new Date(iso);
    return dt.toLocaleString();
  };

  const renderParagraphs = (text) =>
    text.split('\n').map((para, idx) => (
      <p key={idx} className="blog-body__para">{para}</p>
    ));

  return (
    <article className="blog-card fade-in">
      <header className="blog-header">
        <h3 className="blog-title">{blog.title}</h3>
        <time className="blog-meta__timestamp">
          {formatDateTime(blog.createdAt)}
        </time>
      </header>

      <div className="blog-body">
        {renderParagraphs(blog.content)}

        {blog.attachments?.map((att, idx) => {
          if (att.type === 'audio') {
            return (
              <audio key={idx} controls className="attachment-media">
                <source src={att.url} type="audio/mpeg" />
              </audio>
            );
          }
          if (att.type === 'video') {
            return (
              <video key={idx} controls className="attachment-media">
                <source src={att.url} type="video/mp4" />
              </video>
            );
          }
          return null;
        })}
      </div>

      <div className="blog-actions">
        <div className="vote-btns">
          <button
            className="icon-btn like-btn"
            onClick={handleLike}
            aria-label="Like this post"
          >
            <FaThumbsUp /> {likes}
          </button>
          <button
            className="icon-btn dislike-btn"
            onClick={handleDislike}
            aria-label="Dislike this post"
          >
            <FaThumbsDown /> {dislikes}
          </button>
        </div>

        <div className="edit-delete">
          <button
            className="icon-btn edit-btn"
            onClick={() => onEditOpen(blog)}
            aria-label="Edit post"
          >
            <FaEdit /> Edit
          </button>
          <button
            className="icon-btn delete-btn"
            onClick={() => onDelete(blog._id)}
            aria-label="Delete post"
          >
            <FaTrash /> Delete
          </button>
        </div>
      </div>

      <section className="comment-section">
        <h4 className="comment-section__title">
          Comments ({comments.length})
        </h4>

        <ul className="comment-list">
          {comments.length === 0 && (
            <li className="no-comment">No comments yet.</li>
          )}
          {comments.map((comment) => (
            <li key={comment.id} className="comment-entry">
              <div className="comment-main">
                <strong>{comment.name}:</strong> {comment.text}
                <span className="comment-time">
                  {' '}
                  • {formatDateTime(comment.timestamp)}
                </span>
              </div>

              <div className="comment-actions">
                <button
                  className="icon-btn reply-btn"
                  onClick={() => setReplyingTo(comment.id)}
                  aria-label="Reply to comment"
                >
                  <FaReply /> Reply
                </button>
              </div>

              {comment.replies?.length > 0 && (
                <ul className="reply-list">
                  {comment.replies.map((reply) => (
                    <li key={reply.id} className="reply-entry">
                      <strong>{reply.name}:</strong> {reply.text}
                      <span className="comment-time">
                        {' '}
                        • {formatDateTime(reply.timestamp)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              {replyingTo === comment.id && (
                <form
                  className="reply-form"
                  onSubmit={(e) => handleReplySubmit(e, comment.id)}
                >
                  <textarea
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Write your reply..."
                    rows={2}
                    required
                  />
                  <div className="reply-buttons">
                    <button type="submit" className="btn btn-primary small">
                      Reply
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary small"
                      onClick={() => {
                        setReplyingTo(null);
                        setReplyText('');
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </li>
          ))}
        </ul>

        <form className="comment-form" onSubmit={handleCommentSubmit}>
          <input
            type="text"
            placeholder="Your name"
            value={commentName}
            onChange={(e) => setCommentName(e.target.value)}
            maxLength={30}
            required
          />
          <textarea
            placeholder="Your comment"
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            rows={2}
            maxLength={500}
            required
          />
          <button type="submit" className="btn btn-primary">
            Post
          </button>
        </form>
      </section>
    </article>
  );
};

// ✅ PropTypes for better dev validation
BlogItem.propTypes = {
  blog: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    content: PropTypes.string.isRequired,
    likes: PropTypes.number,
    dislikes: PropTypes.number,
    comments: PropTypes.array,
    createdAt: PropTypes.string.isRequired,
    attachments: PropTypes.array,
  }).isRequired,
  onDelete: PropTypes.func.isRequired,
  onEditOpen: PropTypes.func.isRequired,
};

export default memo(BlogItem);
