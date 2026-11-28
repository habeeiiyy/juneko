import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import Layout from './Layout';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import GoalsList from './pages/goals/List';
import JournalDetail from './pages/journal/Detail';
import JournalForm from './pages/journal/Form';
import JournalList from './pages/journal/List';
import LetterDetail from './pages/letters/Detail';
import LetterForm from './pages/letters/Form';
import LettersList from './pages/letters/List';
import MemoryDetail from './pages/memories/Detail';
import MemoryForm from './pages/memories/Form';
import MemoryList from './pages/memories/List';
import ThoughtsList from './pages/thoughts/List';

function ProtectedRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-warmgrey">Loading...</div>;
  }

  return user ? <Outlet /> : <Navigate to="/login" replace />;
}

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="/" element={<Dashboard />} />
            <Route path="/journal" element={<JournalList />} />
            <Route path="/journal/new" element={<JournalForm />} />
            <Route path="/journal/:id" element={<JournalDetail />} />
            <Route path="/journal/:id/edit" element={<JournalForm />} />
            <Route path="/memories" element={<MemoryList />} />
            <Route path="/memories/new" element={<MemoryForm />} />
            <Route path="/memories/:id" element={<MemoryDetail />} />
            <Route path="/memories/:id/edit" element={<MemoryForm />} />
            <Route path="/letters" element={<LettersList />} />
            <Route path="/letters/new" element={<LetterForm />} />
            <Route path="/letters/:id" element={<LetterDetail />} />
            <Route path="/letters/:id/edit" element={<LetterForm />} />
            <Route path="/thoughts" element={<ThoughtsList />} />
            <Route path="/goals" element={<GoalsList />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
