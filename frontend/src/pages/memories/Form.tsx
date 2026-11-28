import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Save, Upload, X } from 'lucide-react';
import api from '../../api';

export default function MemoryForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  
  const [existingPhotos, setExistingPhotos] = useState<any[]>([]);
  const [newPhotos, setNewPhotos] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(isEdit);

  useEffect(() => {
    if (isEdit) {
      const fetchMemory = async () => {
        try {
          const res = await api.get(`/memories/${id}/`);
          setTitle(res.data.title);
          setEventDate(res.data.event_date);
          setDescription(res.data.description);
          setLocation(res.data.location);
          setExistingPhotos(res.data.photos);
        } catch (err) {
          navigate('/memories');
        } finally {
          setLoading(false);
        }
      };
      fetchMemory();
    }
  }, [id, navigate, isEdit]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      const totalPhotos = existingPhotos.length + newPhotos.length + filesArray.length;
      if (totalPhotos > 5) {
        setError('You can upload a maximum of 5 photos per memory.');
        return;
      }
      
      const validFiles = filesArray.filter(file => file.size <= 5 * 1024 * 1024);
      if (validFiles.length < filesArray.length) {
        setError('Some files were ignored because they exceed the 5MB limit.');
      }
      
      setNewPhotos(prev => [...prev, ...validFiles]);
      
      const newUrls = validFiles.map(file => URL.createObjectURL(file));
      setPreviewUrls(prev => [...prev, ...newUrls]);
    }
  };

  const removeNewPhoto = (index: number) => {
    URL.revokeObjectURL(previewUrls[index]);
    setNewPhotos(prev => prev.filter((_, i) => i !== index));
    setPreviewUrls(prev => prev.filter((_, i) => i !== index));
  };

  const removeExistingPhoto = async (photoId: number) => {
    if (window.confirm("Remove this photo?")) {
      try {
        await api.delete(`/memory-photos/${photoId}/`);
        setExistingPhotos(prev => prev.filter(p => p.id !== photoId));
      } catch (err) {
        setError('Failed to delete photo.');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !eventDate) return;
    
    setSaving(true);
    setError('');

    try {
      let memoryId = id;
      const memoryPayload = { title, event_date: eventDate, description, location };
      
      if (isEdit) {
        await api.patch(`/memories/${id}/`, memoryPayload);
      } else {
        const res = await api.post('/memories/', memoryPayload);
        memoryId = res.data.id;
      }

      // Upload new photos
      if (newPhotos.length > 0) {
        for (const file of newPhotos) {
          const formData = new FormData();
          formData.append('memory', memoryId as string);
          formData.append('image', file);
          await api.post('/memory-photos/', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
          });
        }
      }

      navigate(`/memories/${memoryId}`);
    } catch (err) {
      setError('Failed to save memory. Please try again.');
      setSaving(false);
    }
  };

  if (loading) return null;

  return (
    <div className="max-w-3xl mx-auto page-transition-enter-active">
      <Link to={isEdit ? `/memories/${id}` : '/memories'} className="inline-flex items-center text-sm text-warmgrey hover:text-cocoa mb-8 transition-colors">
        <ArrowLeft size={16} className="mr-2" />
        {isEdit ? 'Cancel edit' : 'Back to Timeline'}
      </Link>

      <div className="bg-softwhite rounded-3xl border border-cream shadow-sm overflow-hidden">
        <div className="p-8 md:p-10 border-b border-cream">
          <h1 className="text-3xl font-serif text-cocoa mb-2">{isEdit ? 'Edit memory' : 'Add a memory'}</h1>
          <p className="text-warmgrey text-sm">Save a moment you want to remember.</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 md:p-10 space-y-8">
          {error && <div className="text-sm text-rose bg-rose/5 p-4 rounded-xl border border-rose/10">{error}</div>}
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-cocoa mb-2">Title</label>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="What happened?"
                className="w-full px-4 py-3 bg-ivory border border-cream rounded-xl focus:outline-none focus:border-sage focus:ring-1 focus:ring-sage transition-colors"
                required
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-cocoa mb-2">Date</label>
                <input
                  type="date"
                  value={eventDate}
                  onChange={e => setEventDate(e.target.value)}
                  className="w-full px-4 py-3 bg-ivory border border-cream rounded-xl focus:outline-none focus:border-sage focus:ring-1 focus:ring-sage transition-colors text-cocoa"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-cocoa mb-2">Location (Optional)</label>
                <input
                  type="text"
                  value={location}
                  onChange={e => setLocation(e.target.value)}
                  placeholder="Where were you?"
                  className="w-full px-4 py-3 bg-ivory border border-cream rounded-xl focus:outline-none focus:border-sage focus:ring-1 focus:ring-sage transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-cocoa mb-2">The Story</label>
              <textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Write about this memory..."
                className="w-full h-32 resize-y px-4 py-3 bg-ivory border border-cream rounded-xl focus:outline-none focus:border-sage focus:ring-1 focus:ring-sage transition-colors"
              />
            </div>
          </div>

          <div className="pt-6 border-t border-cream">
            <label className="block text-sm font-medium text-cocoa mb-4">Photographs (Max 5)</label>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
              {existingPhotos.map(photo => (
                <div key={photo.id} className="relative aspect-square rounded-xl overflow-hidden border border-cream bg-ivory group">
                  <img src={`http://127.0.0.1:8000${photo.image}`} alt="Existing" className="w-full h-full object-cover" />
                  <button type="button" onClick={() => removeExistingPhoto(photo.id)} className="absolute top-2 right-2 p-1.5 bg-rose text-softwhite rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                    <X size={14} />
                  </button>
                </div>
              ))}
              
              {previewUrls.map((url, i) => (
                <div key={url} className="relative aspect-square rounded-xl overflow-hidden border border-sage/50 bg-ivory group">
                  <img src={url} alt="Preview" className="w-full h-full object-cover" />
                  <button type="button" onClick={() => removeNewPhoto(i)} className="absolute top-2 right-2 p-1.5 bg-rose text-softwhite rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                    <X size={14} />
                  </button>
                </div>
              ))}

              {(existingPhotos.length + newPhotos.length) < 5 && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="aspect-square rounded-xl border-2 border-dashed border-cream hover:border-sage/50 bg-ivory hover:bg-sage/5 flex flex-col items-center justify-center text-warmgrey hover:text-sage transition-colors"
                >
                  <Upload size={24} className="mb-2" />
                  <span className="text-xs font-medium">Add Photo</span>
                </button>
              )}
            </div>
            
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              accept="image/jpeg, image/png, image/webp"
              multiple
              className="hidden"
            />
            <p className="text-xs text-warmgrey">JPEG, PNG, or WebP. Max 5MB per file.</p>
          </div>

          <div className="pt-8 border-t border-cream flex space-x-3 justify-end">
            <Link to={isEdit ? `/memories/${id}` : '/memories'} className="px-6 py-2.5 rounded-xl text-warmgrey hover:bg-cream/50 transition-colors font-medium text-sm">
              Cancel
            </Link>
            <button
              type="submit"
              disabled={saving || !title.trim() || !eventDate}
              className="inline-flex items-center space-x-2 bg-sage hover:bg-sage/90 text-softwhite px-8 py-2.5 rounded-xl transition-colors disabled:opacity-50 font-medium text-sm"
            >
              <Save size={18} />
              <span>{saving ? 'Saving...' : (isEdit ? 'Update' : 'Save memory')}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
