import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { Book, Plus } from 'lucide-react';
import api from '../../api';

export default function JournalList() {
  const [entries, setEntries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEntries();
  }, []);

  const fetchEntries = async () => {
    try {
      const res = await api.get('/journal/');
      setEntries(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 page-transition-enter-active">
      <div className="flex justify-between items-center border-b border-cream pb-6">
        <div>
          <h1 className="text-4xl font-serif text-cocoa">Our Journal</h1>
          <p className="text-warmgrey mt-2">Thoughts, moments, and letters.</p>
        </div>
        <Link to="/journal/new" className="flex items-center space-x-2 bg-sage hover:bg-sage/90 text-softwhite px-4 py-2 rounded-lg transition-colors text-sm font-medium">
          <Plus size={16} />
          <span>New Entry</span>
        </Link>
      </div>

      {loading ? (
        <div className="animate-pulse space-y-6">
          {[1,2,3,4].map(i => <div key={i} className="h-32 bg-softwhite rounded-xl border border-cream"></div>)}
        </div>
      ) : entries.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {entries.map(entry => (
            <Link key={entry.id} to={`/journal/${entry.id}`} className="block bg-softwhite border border-cream p-6 rounded-2xl hover:border-sage/50 transition-all hover:shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <h3 className="font-serif text-xl text-cocoa font-medium pr-4">{entry.title}</h3>
              </div>
              <p className="text-sm text-warmgrey line-clamp-3 mb-6 leading-relaxed">
                {entry.body}
              </p>
              <div className="flex items-center justify-between text-xs text-warmgrey">
                <div className="space-x-2">
                  <span>{format(new Date(entry.created_at), 'MMMM do, yyyy')}</span>
                  <span>&bull;</span>
                  <span>By {entry.author_detail.first_name}</span>
                </div>
                <span className={`px-2 py-1 rounded-full border ${entry.visibility === 'shared' ? 'bg-sage/10 text-sage border-sage/20' : 'bg-rose/10 text-rose border-rose/20'}`}>
                  {entry.visibility === 'shared' ? 'Shared' : 'Just for me'}
                </span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-24 bg-softwhite rounded-2xl border border-dashed border-cream">
          <Book className="w-12 h-12 text-cream mx-auto mb-4" />
          <p className="text-cocoa font-medium mb-2">No entries yet</p>
          <p className="text-warmgrey text-sm mb-6">Write the first page of your journal.</p>
          <Link to="/journal/new" className="inline-flex items-center space-x-2 bg-sage text-softwhite px-4 py-2 rounded-lg hover:bg-sage/90 transition-colors text-sm">
            <Plus size={16} />
            <span>Write Entry</span>
          </Link>
        </div>
      )}
    </div>
  );
}
