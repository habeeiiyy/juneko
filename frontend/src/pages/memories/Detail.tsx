import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { ArrowLeft, Edit3, Trash2, MapPin, Calendar, User } from 'lucide-react';
import api from '../../api';
import { useAuth } from '../../AuthContext';

export default function MemoryDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [memory, setMemory] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMemory();
  }, [id]);

  const fetchMemory = async () => {
    try {
      const res = await api.get(`/memories/${id}/`);
      setMemory(res.data);
    } catch (error) {
      console.error(error);
      navigate('/memories');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to delete this memory? All associated photos will be lost.")) {
      try {
        await api.delete(`/memories/${id}/`);
        navigate('/memories');
      } catch (error) {
        console.error("Failed to delete", error);
      }
    }
  };

  if (loading) return <div className="animate-pulse h-64 bg-softwhite rounded-2xl border border-cream mt-8"></div>;
  if (!memory) return null;

  const isCreator = user?.id === memory.creator;

  return (
    <div className="max-w-4xl mx-auto page-transition-enter-active">
      <div className="flex justify-between items-center mb-8">
        <Link to="/memories" className="inline-flex items-center text-sm text-warmgrey hover:text-cocoa transition-colors">
          <ArrowLeft size={16} className="mr-2" />
          Back to Timeline
        </Link>
        {isCreator && (
          <div className="flex space-x-4">
            <Link to={`/memories/${id}/edit`} className="inline-flex items-center space-x-2 text-sm text-warmgrey hover:text-sage transition-colors">
              <Edit3 size={16} />
              <span>Edit</span>
            </Link>
            <button onClick={handleDelete} className="inline-flex items-center space-x-2 text-sm text-warmgrey hover:text-rose transition-colors">
              <Trash2 size={16} />
              <span>Delete</span>
            </button>
          </div>
        )}
      </div>
      
      <div className="bg-softwhite rounded-3xl shadow-sm border border-cream overflow-hidden mb-12">
        <div className="p-8 md:p-12 text-center max-w-2xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-serif text-cocoa leading-tight mb-8">{memory.title}</h1>
          
          <div className="flex flex-wrap justify-center gap-6 text-sm text-warmgrey mb-8">
            <div className="flex items-center">
              <Calendar size={16} className="mr-2 text-sage" />
              {format(new Date(memory.event_date), 'MMMM do, yyyy')}
            </div>
            {memory.location && (
              <div className="flex items-center">
                <MapPin size={16} className="mr-2 text-sage" />
                {memory.location}
              </div>
            )}
            <div className="flex items-center">
              <User size={16} className="mr-2 text-sage" />
              Added by {memory.creator_detail.first_name}
            </div>
          </div>

          {memory.description && (
            <p className="font-serif text-lg text-cocoa/90 leading-relaxed whitespace-pre-wrap">
              {memory.description}
            </p>
          )}
        </div>
      </div>

      {memory.photos && memory.photos.length > 0 && (
        <div className="space-y-6">
          <h3 className="font-serif text-2xl text-cocoa text-center mb-8">Photographs</h3>
          <div className={`grid gap-4 ${memory.photos.length === 1 ? 'grid-cols-1 max-w-2xl mx-auto' : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'}`}>
            {memory.photos.map((photo: any) => (
              <div key={photo.id} className="group relative aspect-square md:aspect-auto md:h-80 bg-ivory rounded-2xl overflow-hidden border border-cream">
                <img 
                  src={`http://127.0.0.1:8000${photo.image}`} 
                  alt={photo.caption || memory.title} 
                  className="w-full h-full object-cover"
                />
                {photo.caption && (
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-cocoa/80 to-transparent p-4 pt-12 opacity-0 group-hover:opacity-100 transition-opacity">
                    <p className="text-softwhite text-sm">{photo.caption}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
