import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Save, Send } from 'lucide-react';
import api from '../../api';

export default function LetterForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [occasion, setOccasion] = useState('');
  
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(isEdit);

  useEffect(() => {
    if (isEdit) {
      const fetchLetter = async () => {
        try {
          const res = await api.get(`/letters/${id}/`);
          setTitle(res.data.title);
          setBody(res.data.body);
          setOccasion(res.data.occasion || '');
        } catch (err) {
          navigate('/letters');
        } finally {
          setLoading(false);
        }
      };
      fetchLetter();
    }
  }, [id, navigate, isEdit]);

  const handleSubmit = async (e: React.FormEvent, action: 'save' | 'send') => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    
    setSaving(true);
    setError('');

    try {
      let letterId = id;
      const payload = { title, body, occasion };
      
      if (isEdit) {
        await api.patch(`/letters/${id}/`, payload);
      } else {
        const res = await api.post('/letters/', payload);
        letterId = res.data.id;
      }

      if (action === 'send') {
        if (window.confirm("Send this letter? You will not be able to edit it once sent.")) {
          await api.post(`/letters/${letterId}/send_letter/`);
          navigate('/letters');
        } else {
          setSaving(false);
          if (!isEdit) navigate(`/letters/${letterId}/edit`);
          return;
        }
      } else {
        navigate('/letters');
      }
    } catch (err) {
      setError('Failed to save letter. Please try again.');
      setSaving(false);
    }
  };

  if (loading) return null;

  return (
    <div className="max-w-3xl mx-auto page-transition-enter-active">
      <Link to="/letters" className="inline-flex items-center text-sm text-warmgrey hover:text-cocoa mb-8 transition-colors">
        <ArrowLeft size={16} className="mr-2" />
        Back to Letters
      </Link>

      <form className="bg-softwhite border border-cream rounded-3xl shadow-sm overflow-hidden">
        <div className="p-8 md:p-12 border-b border-cream bg-ivory/50">
          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Letter Title..."
            className="w-full text-4xl font-serif text-cocoa bg-transparent border-0 focus:ring-0 px-0 placeholder:text-warmgrey/50 mb-4"
            autoFocus
            required
          />
          <input
            type="text"
            value={occasion}
            onChange={e => setOccasion(e.target.value)}
            placeholder="Occasion (optional, e.g. Our Anniversary)"
            className="w-full text-sm text-cocoa bg-transparent border-0 focus:ring-0 px-0 placeholder:text-warmgrey/50"
          />
        </div>

        <div className="p-8 md:p-12">
          {error && <div className="text-sm text-rose bg-rose/5 p-3 rounded-lg border border-rose/10 mb-6">{error}</div>}
          
          <textarea
            value={body}
            onChange={e => setBody(e.target.value)}
            placeholder="Write your letter here..."
            className="w-full h-[500px] resize-y font-serif text-lg leading-relaxed text-cocoa bg-transparent border-0 focus:ring-0 p-0 placeholder:text-warmgrey/50"
            required
          />
        </div>

        <div className="p-8 border-t border-cream bg-ivory/50 flex justify-end space-x-4">
          <button
            type="button"
            onClick={(e) => handleSubmit(e, 'save')}
            disabled={saving || !title.trim() || !body.trim()}
            className="inline-flex items-center space-x-2 text-warmgrey bg-transparent border border-warmgrey/30 hover:border-warmgrey px-6 py-2.5 rounded-xl transition-colors disabled:opacity-50 font-medium text-sm"
          >
            <Save size={16} />
            <span>Save Draft</span>
          </button>
          
          <button
            type="button"
            onClick={(e) => handleSubmit(e, 'send')}
            disabled={saving || !title.trim() || !body.trim()}
            className="inline-flex items-center space-x-2 bg-sage hover:bg-sage/90 text-softwhite px-8 py-2.5 rounded-xl transition-colors disabled:opacity-50 font-medium text-sm"
          >
            <Send size={16} />
            <span>Send Letter</span>
          </button>
        </div>
      </form>
    </div>
  );
}
