import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { ArrowLeft } from 'lucide-react';
import api from '../../api';
import { useAuth } from '../../AuthContext';

export default function LetterDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [letter, setLetter] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLetter();
  }, [id]);

  const fetchLetter = async () => {
    try {
      const res = await api.get(`/letters/${id}/`);
      setLetter(res.data);
      
      // If user is recipient and it's not read yet
      if (res.data.recipient === user?.id && !res.data.read_at) {
        await api.post(`/letters/${id}/mark_read/`);
      }
    } catch (error) {
      console.error(error);
      navigate('/letters');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="animate-pulse h-96 bg-softwhite rounded-3xl border border-cream mt-8"></div>;
  if (!letter) return null;

  return (
    <div className="max-w-2xl mx-auto page-transition-enter-active">
      <Link to="/letters" className="inline-flex items-center text-sm text-warmgrey hover:text-cocoa mb-8 transition-colors">
        <ArrowLeft size={16} className="mr-2" />
        Back to Inbox
      </Link>
      
      <article className="bg-ivory shadow-md border border-cream/50 min-h-[600px] p-8 md:p-16 relative">
        {/* Decorative corner borders to make it look like a letter */}
        <div className="absolute top-4 left-4 w-12 h-12 border-t-2 border-l-2 border-sage/20"></div>
        <div className="absolute top-4 right-4 w-12 h-12 border-t-2 border-r-2 border-sage/20"></div>
        <div className="absolute bottom-4 left-4 w-12 h-12 border-b-2 border-l-2 border-sage/20"></div>
        <div className="absolute bottom-4 right-4 w-12 h-12 border-b-2 border-r-2 border-sage/20"></div>

        <div className="mb-12 text-center">
          <h1 className="text-4xl md:text-5xl font-serif text-cocoa leading-tight mb-6">{letter.title}</h1>
          <div className="text-sm text-warmgrey italic">
            <p>A letter from {letter.sender_detail.first_name}</p>
            <p className="mt-1">{format(new Date(letter.sent_at), 'MMMM do, yyyy')}</p>
            {letter.occasion && (
              <p className="mt-4 px-4 py-1 border border-cream inline-block rounded-full text-xs text-sage uppercase tracking-widest">{letter.occasion}</p>
            )}
          </div>
        </div>

        <div className="prose prose-stone prose-p:leading-loose prose-p:text-cocoa/90 max-w-none font-serif text-lg whitespace-pre-wrap">
          {letter.body}
        </div>
      </article>
    </div>
  );
}
