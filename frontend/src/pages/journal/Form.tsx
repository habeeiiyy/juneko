import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Save, X } from 'lucide-react';
import api from '../../api';

export default function JournalForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [visibility, setVisibility] = useState('shared');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(isEdit);

  useEffect(() => {
    if (isEdit) {
      const fetchEntry = async () => {
        try {
          const res = await api.get(`/journal/${id}/`);
          setTitle(res.data.title);
          setBody(res.data.body);
          setVisibility(res.data.visibility);
        } catch (err) {
          navigate('/journal');
        } finally {
          setLoading(false);
        }
      };
      fetchEntry();
    }
  }, [id, navigate, isEdit]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    
    setSaving(true);
    setError('');

    try {
      const payload = { title, body, visibility };
      if (isEdit) {
        await api.patch(`/journal/${id}/`, payload);
        navigate(`/journal/${id}`);
      } else {
        const res = await api.post('/journal/', payload);
        navigate(`/journal/${res.data.id}`);
      }
    } catch (err) {
      setError('Failed to save entry. Please try again.');
      setSaving(false);
    }
  };

  if (loading) return null;

  return (
    <div className="max-w-3xl mx-auto page-transition-enter-active">
      <Link to={isEdit ? `/journal/${id}` : '/journal'} className="inline-flex items-center text-sm text-warmgrey hover:text-cocoa mb-8 transition-colors">
        <ArrowLeft size={16} className="mr-2" />
        {isEdit ? 'Cancel edit' : 'Back to Journal'}
      </Link>

      <form onSubmit={handleSubmit} className="space-y-6 bg-softwhite p-8 md:p-10 rounded-3xl border border-cream shadow-sm">
        {error && <div className="text-sm text-rose bg-rose/5 p-3 rounded-lg border border-rose/10">{error}</div>}
        
        <div>
          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="A title for your thoughts..."
            className="w-full text-3xl font-serif text-cocoa bg-transparent border-0 border-b border-cream focus:border-sage focus:ring-0 px-0 py-3 placeholder:text-warmgrey/50 transition-colors"
            autoFocus
            required
          />
        </div>

        <div>
          <textarea
            value={body}
            onChange={e => setBody(e.target.value)}
            placeholder="Start writing..."
            className="w-full h-96 resize-none font-serif text-lg text-cocoa bg-transparent border-0 focus:ring-0 p-0 placeholder:text-warmgrey/50"
            required
          />
        </div>

        <div className="pt-6 border-t border-cream flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-4 bg-ivory p-1 rounded-xl border border-cream">
            <button
              type="button"
              onClick={() => setVisibility('shared')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${visibility === 'shared' ? 'bg-softwhite text-sage shadow-sm border border-cream' : 'text-warmgrey hover:text-cocoa'}`}
            >
              Shared with us
            </button>
            <button
              type="button"
              onClick={() => setVisibility('private')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${visibility === 'private' ? 'bg-softwhite text-rose shadow-sm border border-cream' : 'text-warmgrey hover:text-cocoa'}`}
            >
              Just for me
            </button>
          </div>

          <div className="flex space-x-3 w-full md:w-auto">
            <Link to={isEdit ? `/journal/${id}` : '/journal'} className="flex-1 md:flex-none inline-flex justify-center items-center px-6 py-2.5 rounded-xl text-warmgrey hover:bg-cream/50 transition-colors font-medium text-sm">
              Cancel
            </Link>
            <button
              type="submit"
              disabled={saving || !title.trim() || !body.trim()}
              className="flex-1 md:flex-none inline-flex justify-center items-center space-x-2 bg-sage hover:bg-sage/90 text-softwhite px-8 py-2.5 rounded-xl transition-colors disabled:opacity-50 font-medium text-sm"
            >
              <Save size={18} />
              <span>{saving ? 'Saving...' : (isEdit ? 'Update' : 'Publish')}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
