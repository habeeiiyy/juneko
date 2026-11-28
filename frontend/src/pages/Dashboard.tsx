import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PenLine, ImageIcon, Book } from 'lucide-react';
import { format } from 'date-fns';
import { useAuth } from '../AuthContext';
import api from '../api';

export default function Dashboard() {
  const { user } = useAuth();
  const [entries, setEntries] = useState<any[]>([]);
  const [memories, setMemories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [entriesRes, memoriesRes] = await Promise.all([
          api.get('/journal/?ordering=-created_at&limit=3'),
          api.get('/memories/?ordering=-event_date&limit=3'),
        ]);
        // Simple manual limit since we haven't set up pagination properly on backend
        setEntries(entriesRes.data.slice(0, 3));
        setMemories(memoriesRes.data.slice(0, 3));
      } catch (error) {
        console.error("Failed to load dashboard data", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const today = format(new Date(), 'EEEE, MMMM do, yyyy');

  return (
    <div className="space-y-12 page-transition-enter-active">
      <section className="text-center space-y-4 pt-8">
        <h1 className="text-4xl font-serif text-cocoa">Welcome back, {user?.first_name}</h1>
        <p className="text-warmgrey font-serif italic text-xl">Another day, another memory to keep.</p>
        <p className="text-sm text-sage">{today}</p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link to="/journal/new" className="group bg-softwhite border border-cream p-6 rounded-2xl shadow-sm hover:shadow-md hover:border-sage/30 transition-all flex items-center space-x-4">
          <div className="bg-ivory p-3 rounded-full group-hover:bg-sage/10 transition-colors">
            <PenLine className="text-sage" size={24} />
          </div>
          <div>
            <h3 className="font-medium text-cocoa text-lg">Write in our journal</h3>
            <p className="text-sm text-warmgrey">Save a thought for today</p>
          </div>
        </Link>
        <Link to="/memories/new" className="group bg-softwhite border border-cream p-6 rounded-2xl shadow-sm hover:shadow-md hover:border-rose/30 transition-all flex items-center space-x-4">
          <div className="bg-ivory p-3 rounded-full group-hover:bg-rose/10 transition-colors">
            <ImageIcon className="text-rose" size={24} />
          </div>
          <div>
            <h3 className="font-medium text-cocoa text-lg">Add a memory</h3>
            <p className="text-sm text-warmgrey">Upload photos and tell a story</p>
          </div>
        </Link>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <section>
          <div className="flex justify-between items-end mb-6">
            <h2 className="text-2xl font-serif text-cocoa">Recent Entries</h2>
            <Link to="/journal" className="text-sm text-sage hover:text-cocoa transition-colors">View all &rarr;</Link>
          </div>
          {loading ? (
            <div className="animate-pulse space-y-4">
              {[1,2,3].map(i => <div key={i} className="h-24 bg-cream/50 rounded-xl"></div>)}
            </div>
          ) : entries.length > 0 ? (
            <div className="space-y-4">
              {entries.map(entry => (
                <Link key={entry.id} to={`/journal/${entry.id}`} className="block bg-softwhite border border-cream p-5 rounded-xl hover:border-sage/50 transition-colors">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-medium text-cocoa truncate pr-4">{entry.title}</h3>
                    <span className="text-xs text-warmgrey whitespace-nowrap">{format(new Date(entry.created_at), 'MMM d')}</span>
                  </div>
                  <p className="text-sm text-warmgrey line-clamp-2">{entry.body}</p>
                  <div className="mt-3 flex items-center text-xs text-warmgrey space-x-2">
                    <span>By {entry.author_detail.first_name}</span>
                    <span>&bull;</span>
                    <span className={entry.visibility === 'shared' ? 'text-sage' : 'text-rose'}>
                      {entry.visibility === 'shared' ? 'Shared' : 'Private'}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-softwhite rounded-xl border border-dashed border-cream">
              <p className="text-warmgrey text-sm">No journal entries yet.</p>
            </div>
          )}
        </section>

        <section>
          <div className="flex justify-between items-end mb-6">
            <h2 className="text-2xl font-serif text-cocoa">Recent Memories</h2>
            <Link to="/memories" className="text-sm text-sage hover:text-cocoa transition-colors">View all &rarr;</Link>
          </div>
          {loading ? (
             <div className="grid grid-cols-2 gap-4 animate-pulse">
                {[1,2].map(i => <div key={i} className="aspect-square bg-cream/50 rounded-xl"></div>)}
             </div>
          ) : memories.length > 0 ? (
            <div className="grid grid-cols-2 gap-4">
              {memories.slice(0, 4).map(memory => {
                const cover = memory.photos?.[0]?.image;
                return (
                  <Link key={memory.id} to={`/memories/${memory.id}`} className="group block aspect-square bg-softwhite border border-cream rounded-xl overflow-hidden relative">
                    {cover ? (
                      <img src={`http://127.0.0.1:8000${cover}`} alt={memory.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-ivory text-sage/40">
                        <ImageIcon size={32} />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-cocoa/80 via-cocoa/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4">
                      <p className="text-softwhite font-medium text-sm truncate">{memory.title}</p>
                      <p className="text-softwhite/80 text-xs">{format(new Date(memory.event_date), 'MMM d, yyyy')}</p>
                    </div>
                  </Link>
                )
              })}
            </div>
          ) : (
             <div className="text-center py-12 bg-softwhite rounded-xl border border-dashed border-cream">
              <p className="text-warmgrey text-sm">No memories added yet.</p>
            </div>
          )}
        </section>
      </div>

      <section className="mt-16 text-center py-12 border-t border-cream">
        <h3 className="font-serif text-sage mb-2 text-lg">Little things worth keeping</h3>
        <p className="text-cocoa italic font-serif">"I carry your heart with me (I carry it in my heart)"</p>
      </section>
    </div>
  );
}
