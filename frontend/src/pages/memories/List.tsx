import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { Plus, ImageIcon, MapPin } from 'lucide-react';
import api from '../../api';

export default function MemoryList() {
  const [memories, setMemories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMemories();
  }, []);

  const fetchMemories = async () => {
    try {
      const res = await api.get('/memories/');
      setMemories(res.data);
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
          <h1 className="text-4xl font-serif text-cocoa">Our Story</h1>
          <p className="text-warmgrey mt-2">Every little moment deserves a place.</p>
        </div>
        <Link to="/memories/new" className="flex items-center space-x-2 bg-sage hover:bg-sage/90 text-softwhite px-4 py-2 rounded-lg transition-colors text-sm font-medium">
          <Plus size={16} />
          <span>Add Memory</span>
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
          {[1,2,3,4,5,6].map(i => <div key={i} className="h-64 bg-softwhite rounded-2xl border border-cream"></div>)}
        </div>
      ) : memories.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {memories.map(memory => {
            const cover = memory.photos?.[0]?.image;
            return (
              <Link key={memory.id} to={`/memories/${memory.id}`} className="group flex flex-col bg-softwhite border border-cream rounded-2xl overflow-hidden hover:shadow-md transition-all hover:border-sage/30">
                <div className="aspect-[4/3] bg-ivory relative overflow-hidden">
                  {cover ? (
                    <img src={`http://127.0.0.1:8000${cover}`} alt={memory.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-sage/20">
                      <ImageIcon size={48} />
                    </div>
                  )}
                  {memory.photos?.length > 1 && (
                    <div className="absolute bottom-3 right-3 bg-cocoa/60 backdrop-blur-sm text-softwhite text-xs px-2 py-1 rounded-md flex items-center space-x-1">
                      <ImageIcon size={12} />
                      <span>{memory.photos.length}</span>
                    </div>
                  )}
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <div className="text-xs text-sage font-medium mb-1">
                    {format(new Date(memory.event_date), 'MMMM d, yyyy')}
                  </div>
                  <h3 className="font-serif text-lg text-cocoa font-medium mb-2 line-clamp-1">{memory.title}</h3>
                  <p className="text-sm text-warmgrey line-clamp-2 mb-4 flex-1">{memory.description}</p>
                  
                  <div className="flex items-center justify-between text-xs text-warmgrey pt-4 border-t border-cream">
                    <span>Added by {memory.creator_detail.first_name}</span>
                    {memory.location && (
                      <div className="flex items-center">
                        <MapPin size={12} className="mr-1" />
                        <span className="truncate max-w-[100px]">{memory.location}</span>
                      </div>
                    )}
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      ) : (
        <div className="text-center py-24 bg-softwhite rounded-2xl border border-dashed border-cream">
          <ImageIcon className="w-12 h-12 text-cream mx-auto mb-4" />
          <p className="text-cocoa font-medium mb-2">No memories yet</p>
          <p className="text-warmgrey text-sm mb-6">Start building your timeline together.</p>
          <Link to="/memories/new" className="inline-flex items-center space-x-2 bg-sage text-softwhite px-4 py-2 rounded-lg hover:bg-sage/90 transition-colors text-sm">
            <Plus size={16} />
            <span>Add Memory</span>
          </Link>
        </div>
      )}
    </div>
  );
}
