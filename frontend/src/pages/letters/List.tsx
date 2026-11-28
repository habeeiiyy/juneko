import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { Plus, Mail, Edit3, Trash2 } from 'lucide-react';
import api from '../../api';
import { useAuth } from '../../AuthContext';

export default function LettersList() {
  const { user } = useAuth();
  const [received, setReceived] = useState<any[]>([]);
  const [sent, setSent] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'received' | 'sent'>('received');

  useEffect(() => {
    fetchLetters();
  }, []);

  const fetchLetters = async () => {
    try {
      const [resReceived, resSent] = await Promise.all([
        api.get('/letters/received/'),
        api.get('/letters/sent/')
      ]);
      setReceived(resReceived.data);
      setSent(resSent.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this draft?")) return;
    try {
      await api.delete(`/letters/${id}/`);
      setSent(sent.filter(l => l.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const renderReceived = () => {
    if (received.length === 0) {
      return (
        <div className="text-center py-16 bg-softwhite border border-dashed border-cream rounded-3xl">
          <Mail className="w-12 h-12 text-cream mx-auto mb-4" />
          <p className="text-warmgrey text-sm">You haven't received any letters yet.</p>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {received.map(letter => (
          <Link key={letter.id} to={`/letters/${letter.id}`} className={`block border p-6 rounded-3xl transition-all group ${!letter.read_at ? 'bg-softwhite border-sage hover:border-sage' : 'bg-ivory border-cream hover:border-sage/40'}`}>
            <div className="flex items-start justify-between">
              <div>
                <h3 className={`font-serif text-xl mb-1 ${!letter.read_at ? 'text-cocoa font-semibold' : 'text-cocoa/80'}`}>
                  {letter.title}
                </h3>
                <p className="text-sm text-warmgrey">
                  From {letter.sender_detail.first_name} &bull; {format(new Date(letter.sent_at), 'MMMM d, yyyy')}
                </p>
              </div>
              {!letter.read_at && (
                <span className="w-3 h-3 bg-sage rounded-full"></span>
              )}
            </div>
          </Link>
        ))}
      </div>
    );
  };

  const renderSent = () => {
    if (sent.length === 0) {
      return (
        <div className="text-center py-16 bg-softwhite border border-dashed border-cream rounded-3xl">
          <p className="text-warmgrey text-sm mb-4">You haven't written any letters.</p>
          <Link to="/letters/new" className="inline-flex items-center space-x-2 bg-sage hover:bg-sage/90 text-softwhite px-4 py-2 rounded-lg transition-colors text-sm font-medium">
            <Plus size={16} />
            <span>Write a letter</span>
          </Link>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {sent.map(letter => (
          <div key={letter.id} className="bg-softwhite border border-cream p-6 rounded-3xl group">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-serif text-xl text-cocoa mb-1">{letter.title}</h3>
                <p className="text-sm text-warmgrey">
                  To {letter.recipient_detail.first_name} 
                  {letter.status === 'SENT' ? ` • Sent ${format(new Date(letter.sent_at), 'MMM d, yyyy')}` : ' • Draft'}
                  {letter.read_at ? ' (Read)' : ''}
                </p>
              </div>
              <div className="flex items-center space-x-4">
                <span className={`px-2 py-1 text-xs rounded border ${letter.status === 'SENT' ? 'text-sage border-sage/20 bg-sage/5' : 'text-warmgrey border-cream bg-ivory'}`}>
                  {letter.status}
                </span>
                {letter.status === 'DRAFT' && (
                  <div className="flex space-x-2">
                    <Link to={`/letters/${letter.id}/edit`} className="text-warmgrey hover:text-sage opacity-0 group-hover:opacity-100 transition-opacity">
                      <Edit3 size={16} />
                    </Link>
                    <button onClick={() => handleDelete(letter.id)} className="text-warmgrey hover:text-rose opacity-0 group-hover:opacity-100 transition-opacity">
                      <Trash2 size={16} />
                    </button>
                  </div>
                )}
                {letter.status === 'SENT' && (
                  <Link to={`/letters/${letter.id}`} className="text-sm text-sage hover:text-cocoa">View</Link>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 page-transition-enter-active">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-serif text-cocoa">Letters to You</h1>
          <p className="text-warmgrey mt-2">A place for longer thoughts and special occasions.</p>
        </div>
        <Link to="/letters/new" className="flex items-center space-x-2 bg-sage hover:bg-sage/90 text-softwhite px-4 py-2 rounded-lg transition-colors text-sm font-medium">
          <Plus size={16} />
          <span>Write Letter</span>
        </Link>
      </div>

      <div className="flex space-x-4 border-b border-cream">
        <button
          onClick={() => setActiveTab('received')}
          className={`pb-3 px-4 text-sm font-medium transition-colors ${activeTab === 'received' ? 'text-sage border-b-2 border-sage' : 'text-warmgrey hover:text-cocoa'}`}
        >
          Received
          {received.filter(l => !l.read_at).length > 0 && (
            <span className="ml-2 bg-rose text-softwhite px-2 py-0.5 rounded-full text-xs">
              {received.filter(l => !l.read_at).length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('sent')}
          className={`pb-3 px-4 text-sm font-medium transition-colors ${activeTab === 'sent' ? 'text-sage border-b-2 border-sage' : 'text-warmgrey hover:text-cocoa'}`}
        >
          Written by Me
        </button>
      </div>

      {loading ? (
        <div className="animate-pulse space-y-4">
          {[1,2,3].map(i => <div key={i} className="h-24 bg-softwhite rounded-3xl border border-cream"></div>)}
        </div>
      ) : activeTab === 'received' ? renderReceived() : renderSent()}
    </div>
  );
}
