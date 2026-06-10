import React, { useState } from 'react';
import { Plus, Edit, Trash2, Search, Newspaper, Filter } from 'lucide-react';
import AdminPageHeader from '../../components/admin/AdminPageHeader';

const sampleNews = [
  { id: 1, title: 'FIFA World Cup 2030 Ticket Sales Open', date: '2026-06-01', status: 'published', category: 'Announcements' },
  { id: 2, title: 'Morocco Stadiums Ready for the Big Event', date: '2026-06-03', status: 'published', category: 'Stadiums' },
  { id: 3, title: 'Ticket Booking Tips for World Cup Fans', date: '2026-06-05', status: 'draft', category: 'Tips' },
];

const NewsManagement = () => {
  const [articles, setArticles] = useState(sampleNews);
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingArticle, setEditingArticle] = useState(null);
  const [formData, setFormData] = useState({ title: '', content: '', category: 'Announcements', status: 'draft' });

  const filteredArticles = articles.filter((a) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return a.title.toLowerCase().includes(q);
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingArticle) {
      setArticles(articles.map(a => a.id === editingArticle.id ? { ...a, ...formData } : a));
    } else {
      setArticles([...articles, { id: Date.now(), ...formData, date: new Date().toISOString().split('T')[0] }]);
    }
    setShowModal(false);
    setEditingArticle(null);
    setFormData({ title: '', content: '', category: 'Announcements', status: 'draft' });
  };

  const handleDelete = (id) => {
    if (confirm('Delete this article?')) setArticles(articles.filter(a => a.id !== id));
  };

  const handleEdit = (article) => {
    setEditingArticle(article);
    setFormData({ title: article.title, content: article.content || '', category: article.category, status: article.status });
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingArticle(null);
    setFormData({ title: '', content: '', category: 'Announcements', status: 'draft' });
  };

  return (
    <>
      <AdminPageHeader
        title="News Management"
        subtitle="Create and manage World Cup news articles"
        actions={
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="fp-btn fp-btn--primary fp-btn--sm"
          >
            <Plus size={16} /> Create Article
          </button>
        }
      />

      <div className="fp-admin-card">
        <div className="fp-admin-card__toolbar">
          <div className="fp-search-wrap">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search articles..."
              className="fp-search-input"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
          <button type="button" className="fp-btn fp-btn--outline fp-btn--icon fp-btn--sm" aria-label="Filter">
            <Filter size={16} />
          </button>
        </div>

        <div className="fp-admin-table-wrap">
          <table className="fp-admin-table">
            <thead>
              <tr>
                <th>Article</th>
                <th>Category</th>
                <th>Date</th>
                <th>Status</th>
                <th className="fp-admin-table__actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredArticles.map(article => (
                <tr key={article.id}>
                  <td>
                    <div className="fp-admin-table__cell-main">
                      <div className="fp-icon-box">
                        <Newspaper size={16} />
                      </div>
                      <span className="fp-admin-table__cell-title">{article.title}</span>
                    </div>
                  </td>
                  <td>
                    <span className="fp-badge fp-badge--muted">{article.category}</span>
                  </td>
                  <td className="fp-admin-table__cell-muted">{new Date(article.date).toLocaleDateString()}</td>
                  <td>
                    <span className={`fp-badge ${article.status === 'published' ? 'fp-badge--green' : 'fp-badge--gold'}`}>
                      {article.status.charAt(0).toUpperCase() + article.status.slice(1)}
                    </span>
                  </td>
                  <td className="fp-admin-table__actions">
                    <div className="fp-admin-table__actions-group">
                      <button
                        type="button"
                        onClick={() => handleEdit(article)}
                        className="fp-btn fp-btn--outline fp-btn--icon fp-btn--sm"
                        aria-label="Edit article"
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(article.id)}
                        className="fp-btn fp-btn--icon fp-btn--sm fp-btn--red-outline"
                        aria-label="Delete article"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredArticles.length === 0 && (
          <div className="fp-empty-state">
            <Newspaper size={48} />
            <p>{searchQuery ? 'No articles match your search' : 'No articles found'}</p>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fp-modal-overlay" onClick={handleCloseModal}>
          <div className="fp-modal fp-modal--lg" onClick={(e) => e.stopPropagation()}>
            <h2 className="fp-modal__title">{editingArticle ? 'Edit Article' : 'Create Article'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="fp-form-group">
                <label className="fp-form-label" htmlFor="article-title">Title</label>
                <input
                  id="article-title"
                  type="text"
                  value={formData.title}
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                  className="fp-form-input"
                  required
                />
              </div>
              <div className="fp-form-group">
                <label className="fp-form-label" htmlFor="article-content">Content</label>
                <textarea
                  id="article-content"
                  rows={4}
                  value={formData.content}
                  onChange={e => setFormData({ ...formData, content: e.target.value })}
                  className="fp-form-textarea"
                />
              </div>
              <div className="fp-admin-grid-2">
                <div className="fp-form-group">
                  <label className="fp-form-label" htmlFor="article-category">Category</label>
                  <select
                    id="article-category"
                    value={formData.category}
                    onChange={e => setFormData({ ...formData, category: e.target.value })}
                    className="fp-select"
                  >
                    {['Announcements', 'Stadiums', 'Teams', 'Tickets', 'Tips'].map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="fp-form-group">
                  <label className="fp-form-label" htmlFor="article-status">Status</label>
                  <select
                    id="article-status"
                    value={formData.status}
                    onChange={e => setFormData({ ...formData, status: e.target.value })}
                    className="fp-select"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </div>
              </div>
              <div className="fp-modal__actions">
                <button type="button" onClick={handleCloseModal} className="fp-btn fp-btn--outline">
                  Cancel
                </button>
                <button type="submit" className="fp-btn fp-btn--primary">
                  {editingArticle ? 'Update' : 'Publish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default NewsManagement;
