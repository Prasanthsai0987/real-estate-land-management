import { Link, NavLink, Route, Routes } from 'react-router-dom';
import Home from './pages/Home.jsx';
import ProjectPage from './pages/ProjectPage.jsx';
import AdminAccess from './pages/AdminAccess.jsx';

export default function App() {
  const nav = ({ isActive }) => `px-3 py-1.5 rounded-md text-sm ${isActive ? 'bg-white text-ink' : 'text-white/80 hover:text-white'}`;
  return (
    <>
      <header className="bg-ink text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link to="/" className="font-display text-xl font-bold">Soma Sai Gardens</Link>
          <nav className="flex gap-1">
            <NavLink to="/" end className={nav}>Projects</NavLink>
            <NavLink to="/admin" className={nav}>Admin</NavLink>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/projects/:id" element={<ProjectPage />} />
          <Route path="/admin" element={<AdminAccess />} />
          <Route path="*" element={<p>Page not found. <Link className="underline" to="/">Go home</Link></p>} />
        </Routes>
      </main>
    </>
  );
}
