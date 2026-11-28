import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { ArrowLeft, Edit3, Trash2 } from 'lucide-react';
import api from '../../api';
import { useAuth } from '../../AuthContext';

export default function JournalDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [entry, setEntry] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEntry();
  }, [id]);

  const fetchEntry = async () => {
    try {
      const res = await api.get(`/journal/${id}/`);
      setEntry(res.data);
    } catch (error) {
      console.error(error);
      navigate('/journal');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to delete this entry? This cannot be undone.")) {
      try {
        await api.delete(`/journal/${id}/`);
        navigate('/journal');
      } catch (error) {
        console.error("Failed to delete", error);
      }
    }
  };

  if (loading) return <div className="animate-pulse h-64 bg-softwhite rounded-2xl border border-cream mt-8"></div>;
  if (!entry) return null;

  const isAuthor = user?.id === entry.author;

  return (
    <div className="max-w-2xl mx-auto page-transition-enter-active">
      <Link to="/journal" className="inline-flex items-center text-sm text-warmgrey hover:text-cocoa mb-8 transition-colors">
        <ArrowLeft size={16} className="mr-2" />
        Back to Journal
      </Link>
      
      <article className="bg-softwhite p-8 md:p-12 rounded-3xl shadow-sm border border-cream">
        <div className="mb-10 text-center">
          <span className={`inline-block px-3 py-1 rounded-full text-xs border mb-6 ${entry.visibility === 'shared' ? 'bg-sage/5 text-sage border-sage/20' : 'bg-rose/5 text-rose border-rose/20'}`}>
            {entry.visibility === 'shared' ? 'Shared with us' : 'Just for me'}
          </span>
          <h1 className="text-4xl md:text-5xl font-serif text-cocoa leading-tight mb-6">{entry.title}</h1>
          <div className="flex items-center justify-center space-x-2 text-sm text-warmgrey">
            <span>{format(new Date(entry.created_at), 'EEEE, MMMM do, yyyy')}</span>
            <span>&bull;</span>
            <span>Written by {entry.author_detail.first_name}</span>
          </div>
        </div>

        <div className="prose prose-stone prose-p:leading-relaxed prose-p:text-cocoa/90 max-w-none font-serif text-lg whitespace-pre-wrap">
          {entry.body}
        </div>

        {isAuthor && (
          <div className="mt-16 pt-8 border-t border-cream flex justify-end space-x-4">
            <Link to={`/journal/${id}/edit`} className="inline-flex items-center space-x-2 text-sm text-warmgrey hover:text-sage transition-colors">
              <Edit3 size={16} />
              <span>Edit</span>
            </Link>
            <button onClick={handleDelete} className="inline-flex items-center space-x-2 text-sm text-warmgrey hover:text-rose transition-colors">
              <Trash2 size={16} />
              <span>Delete</span>
            </button>
          </div>
        )}
      </article>
    </div>
  );
}
