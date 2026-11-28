import React, { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { Plus, Trash2 } from 'lucide-react';
import api from '../../api';
import { useAuth } from '../../AuthContext';

export default function ThoughtsList() {
  const { user } = useAuth();
  const [thoughts, setThoughts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Form state
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [visibility, setVisibility] = useState('SHARED');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [filter, setFilter] = useState<'all' | 'my' | 'shared'>('all');

  useEffect(() => {
    fetchThoughts();
  }, []);

  const fetchThoughts = async () => {
    try {
      const res = await api.get('/thoughts/');
      setThoughts(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;
    
    setIsSubmitting(true);
    try {
      const res = await api.post('/thoughts/', { title, body, visibility });
      setThoughts([res.data, ...thoughts]);
      setTitle('');
      setBody('');
      setVisibility('SHARED');
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this thought?")) return;
    try {
      await api.delete(`/thoughts/${id}/`);
      setThoughts(thoughts.filter(t => t.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const filteredThoughts = thoughts.filter(t => {
    if (filter === 'my') return t.author === user?.id;
    if (filter === 'shared') return t.visibility === 'SHARED';
    return true;
  });

  return (
    <div className="max-w-3xl mx-auto space-y-8 page-transition-enter-active">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-serif text-cocoa">Our Thoughts</h1>
        <p className="text-warmgrey mt-2">A small place for fleeting thoughts and daily notes.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-softwhite border border-cream p-6 rounded-3xl shadow-sm space-y-4">
        <input
          type="text"
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Title (optional)"
          className="w-full text-lg font-serif text-cocoa bg-transparent border-0 focus:ring-0 px-0 placeholder:text-warmgrey/50"
        />
        <textarea
          value={body}
          onChange={e => setBody(e.target.value)}
          placeholder="What's on your mind?"
          className="w-full resize-none font-serif text-lg text-cocoa bg-transparent border-0 focus:ring-0 p-0 placeholder:text-warmgrey/50"
          rows={3}
          required
        />
        <div className="flex items-center justify-between pt-4 border-t border-cream">
          <div className="flex space-x-2">
            <button
              type="button"
              onClick={() => setVisibility('SHARED')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${visibility === 'SHARED' ? 'bg-sage/10 text-sage' : 'text-warmgrey hover:bg-cream/50'}`}
            >
              Share with us
            </button>
            <button
              type="button"
              onClick={() => setVisibility('PRIVATE')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${visibility === 'PRIVATE' ? 'bg-rose/10 text-rose' : 'text-warmgrey hover:bg-cream/50'}`}
            >
              Just for me
            </button>
          </div>
          <button
            type="submit"
            disabled={isSubmitting || !body.trim()}
            className="flex items-center space-x-1 bg-sage hover:bg-sage/90 text-softwhite px-4 py-2 rounded-xl transition-colors disabled:opacity-50 text-sm font-medium"
          >
            <Plus size={16} />
            <span>Save</span>
          </button>
        </div>
      </form>

      <div className="flex justify-center space-x-4 border-b border-cream">
        {['all', 'my', 'shared'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f as any)}
            className={`pb-3 px-2 text-sm font-medium capitalize transition-colors ${filter === f ? 'text-sage border-b-2 border-sage' : 'text-warmgrey hover:text-cocoa'}`}
          >
            {f === 'all' ? 'All Thoughts' : f === 'my' ? 'My Thoughts' : 'Shared Thoughts'}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="animate-pulse space-y-4">
            {[1,2,3].map(i => <div key={i} className="h-32 bg-softwhite rounded-3xl border border-cream"></div>)}
          </div>
        ) : filteredThoughts.length > 0 ? (
          filteredThoughts.map(thought => (
            <div key={thought.id} className="bg-softwhite border border-cream p-6 rounded-3xl group">
              {thought.title && <h3 className="font-medium text-cocoa mb-2">{thought.title}</h3>}
              <p className="font-serif text-lg text-cocoa/90 whitespace-pre-wrap">{thought.body}</p>
              
              <div className="mt-4 pt-4 border-t border-cream flex items-center justify-between text-xs text-warmgrey">
                <div className="flex items-center space-x-2">
                  <span>{thought.author_detail.first_name}</span>
                  <span>&bull;</span>
                  <span>{format(new Date(thought.created_at), 'MMM d, yyyy h:mm a')}</span>
                </div>
                <div className="flex items-center space-x-4">
                  <span className={`px-2 py-1 rounded-md border ${thought.visibility === 'SHARED' ? 'text-sage border-sage/20 bg-sage/5' : 'text-rose border-rose/20 bg-rose/5'}`}>
                    {thought.visibility === 'SHARED' ? 'Shared' : 'Private'}
                  </span>
                  {thought.author === user?.id && (
                    <button onClick={() => handleDelete(thought.id)} className="text-warmgrey hover:text-rose opacity-0 group-hover:opacity-100 transition-opacity">
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-12 text-warmgrey">
            <p>No thoughts found.</p>
          </div>
        )}
      </div>
    </div>
  );
}
