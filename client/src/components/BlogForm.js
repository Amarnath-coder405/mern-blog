import React, { useEffect, useState, useRef } from 'react';
import './BlogForm.css';
import { FaPaperclip } from 'react-icons/fa';

export default function BlogForm({ onSubmit, initialData, onCancel }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [attachments, setAttachments] = useState([]);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || '');
      setContent(initialData.content || '');
      setAttachments(initialData.attachments || []);
    }
  }, [initialData]);

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    const newAtt = files.map(file => {
      const url = URL.createObjectURL(file);
      let type = 'other';
      if (file.type.startsWith('audio/')) type = 'audio';
      else if (file.type.startsWith('video/')) type = 'video';
      return { type, url, file };
    });
    setAttachments(prev => [...prev, ...newAtt]);
    // Reset input so same file can be reselected if removed
    e.target.value = null;
  };

  const removeAttachment = (idx) => {
    setAttachments(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    const data = {
      title: title.trim(),
      content: content.trim(),
      attachments
    };
    onSubmit(data);
    setTitle('');
    setContent('');
    setAttachments([]);
    if (fileInputRef.current) fileInputRef.current.value = null;
  };

  return (
    <form className="form-post" onSubmit={handleSubmit} noValidate>
      <label htmlFor="post-title" className="visually-hidden">Title</label>
      <input
        id="post-title"
        name="title"
        type="text"
        placeholder="Title"
        value={title}
        onChange={e => setTitle(e.target.value)}
        maxLength={150}
        required
        aria-required="true"
        autoComplete="off"
      />

      <label htmlFor="post-content" className="visually-hidden">Content</label>
      <textarea
        id="post-content"
        name="content"
        placeholder="Write your content (use newlines for paragraphs)..."
        rows={6}
        value={content}
        onChange={e => setContent(e.target.value)}
        maxLength={5000}
        required
        aria-required="true"
      />

      <div className="attachment-section">
        <label htmlFor="attachment-input" className="attachment-label" tabIndex={0}>
          <FaPaperclip aria-hidden="true" /> Attach (audio/video)
        </label>
        <input
          ref={fileInputRef}
          id="attachment-input"
          name="attachments"
          type="file"
          accept="audio/*,video/*"
          multiple
          onChange={handleFileChange}
          style={{ display: 'none' }}
          aria-label="Upload audio or video files"
        />
      </div>

      <div className="attachment-preview" aria-live="polite">
        {attachments.map((att, idx) => (
          <div key={idx} className="att-preview-item">
            {att.type === 'audio' ? (
              <audio controls src={att.url} />
            ) : att.type === 'video' ? (
              <video controls src={att.url} style={{ maxWidth: '100%' }} />
            ) : null}
            <button
              type="button"
              className="btn remove-att-btn"
              aria-label={`Remove attachment ${idx + 1}`}
              onClick={() => removeAttachment(idx)}
            >
              Remove
            </button>
          </div>
        ))}
      </div>

      <div className="form-btns">
        <button type="submit" className="btn btn-primary" aria-label={initialData ? 'Update Post' : 'Publish Post'}>
          {initialData ? 'Update Post' : 'Publish'}
        </button>
        {onCancel && (
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
