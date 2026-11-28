import React, { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { Plus, Trash2, Check, X } from 'lucide-react';
import api from '../../api';

export default function GoalsList() {
  const [goals, setGoals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Form state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');

  useEffect(() => {
    fetchGoals();
  }, []);

  const fetchGoals = async () => {
    try {
      const res = await api.get('/goals/');
      setGoals(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (goal: any) => {
    const updated = { ...goal, is_completed: !goal.is_completed };
    // Optimistic update
    setGoals(goals.map(g => g.id === goal.id ? updated : g));
    try {
      const res = await api.patch(`/goals/${goal.id}/`, { is_completed: !goal.is_completed });
      setGoals(goals.map(g => g.id === goal.id ? res.data : g));
    } catch (err) {
      // Revert on error
      setGoals(goals.map(g => g.id === goal.id ? goal : g));
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this goal?")) return;
    try {
      await api.delete(`/goals/${id}/`);
      setGoals(goals.filter(g => g.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    
    try {
      const payload: any = { title };
      if (category.trim()) payload.category = category;
      if (targetDate) payload.target_date = targetDate;
      
      const res = await api.post('/goals/', payload);
      setGoals([...goals, res.data]);
      setTitle('');
      setCategory('');
      setTargetDate('');
      setIsAdding(false);
    } catch (err) {
      console.error(err);
    }
  };

  const filteredGoals = goals.filter(g => {
    if (filter === 'active') return !g.is_completed;
    if (filter === 'completed') return g.is_completed;
    return true;
  });

  const activeGoals = goals.filter(g => !g.is_completed).length;
  const totalGoals = goals.length;
  const completedGoals = totalGoals - activeGoals;
  const progressPercent = totalGoals > 0 ? (completedGoals / totalGoals) * 100 : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-8 page-transition-enter-active">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-cream pb-6">
        <div>
          <h1 className="text-4xl font-serif text-cocoa">Our Goals</h1>
          <p className="text-warmgrey mt-2">Things we want to do and achieve together.</p>
        </div>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="mt-4 md:mt-0 flex items-center space-x-2 bg-sage hover:bg-sage/90 text-softwhite px-4 py-2 rounded-lg transition-colors text-sm font-medium"
        >
          {isAdding ? <X size={16} /> : <Plus size={16} />}
          <span>{isAdding ? 'Cancel' : 'New Goal'}</span>
        </button>
      </div>

      <div className="bg-softwhite border border-cream rounded-2xl p-6 shadow-sm">
        <div className="flex justify-between text-sm mb-3 text-cocoa font-medium">
          <span>Overall Progress</span>
          <span>{completedGoals} of {totalGoals} Goals Completed</span>
        </div>
        <div className="h-3 w-full bg-ivory border border-cream rounded-full overflow-hidden">
          <div 
            className="h-full bg-sage transition-all duration-1000" 
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {isAdding && (
        <form onSubmit={handleSubmit} className="bg-softwhite border border-sage/40 p-6 rounded-2xl shadow-sm space-y-4 animate-in fade-in slide-in-from-top-4">
          <div>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="What do you want to achieve?"
              className="w-full text-lg font-serif text-cocoa bg-ivory border border-cream rounded-xl focus:border-sage px-4 py-3"
              autoFocus
              required
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              value={category}
              onChange={e => setCategory(e.target.value)}
              placeholder="Category (e.g. Places to visit, Things to try)"
              className="w-full text-sm text-cocoa bg-ivory border border-cream rounded-xl focus:border-sage px-4 py-2"
            />
            <input
              type="date"
              value={targetDate}
              onChange={e => setTargetDate(e.target.value)}
              className="w-full text-sm text-cocoa bg-ivory border border-cream rounded-xl focus:border-sage px-4 py-2"
            />
          </div>
          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={!title.trim()}
              className="bg-sage text-softwhite px-6 py-2 rounded-xl text-sm font-medium hover:bg-sage/90 disabled:opacity-50"
            >
              Add Goal
            </button>
          </div>
        </form>
      )}

      <div className="flex space-x-4 border-b border-cream">
        {['all', 'active', 'completed'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f as any)}
            className={`pb-3 px-2 text-sm font-medium capitalize transition-colors ${filter === f ? 'text-sage border-b-2 border-sage' : 'text-warmgrey hover:text-cocoa'}`}
          >
            {f} Goals
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {loading ? (
          <div className="animate-pulse space-y-3">
            {[1,2,3,4].map(i => <div key={i} className="h-16 bg-softwhite rounded-2xl border border-cream"></div>)}
          </div>
        ) : filteredGoals.length > 0 ? (
          filteredGoals.map(goal => (
            <div key={goal.id} className={`group flex items-center p-4 rounded-2xl border transition-all ${goal.is_completed ? 'bg-ivory border-cream/50' : 'bg-softwhite border-cream hover:border-sage/40'}`}>
              <button 
                onClick={() => handleToggle(goal)}
                className={`w-6 h-6 rounded flex items-center justify-center border mr-4 transition-colors ${goal.is_completed ? 'bg-sage border-sage text-softwhite' : 'border-warmgrey/50 hover:border-sage text-transparent hover:text-sage/20'}`}
              >
                <Check size={14} />
              </button>
              
              <div className="flex-1 min-w-0">
                <h3 className={`font-medium truncate ${goal.is_completed ? 'text-warmgrey line-through' : 'text-cocoa'}`}>
                  {goal.title}
                </h3>
                <div className="flex items-center text-xs text-warmgrey space-x-3 mt-1">
                  {goal.category && (
                    <span className="bg-cream/50 px-2 py-0.5 rounded">{goal.category}</span>
                  )}
                  {goal.target_date && (
                    <span>Due: {format(new Date(goal.target_date), 'MMM d, yyyy')}</span>
                  )}
                  <span>Added by {goal.created_by_detail.first_name}</span>
                </div>
              </div>

              <button 
                onClick={() => handleDelete(goal.id)}
                className="ml-4 p-2 text-warmgrey hover:text-rose opacity-0 group-hover:opacity-100 transition-opacity rounded-lg hover:bg-rose/5"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))
        ) : (
          <div className="text-center py-12 text-warmgrey">
            <p>No goals found.</p>
          </div>
        )}
      </div>
    </div>
  );
}
