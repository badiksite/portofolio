import { NavLink } from 'react-router-dom';
import { LayoutDashboard, User, FolderGit2, LogIn, HardDrive } from 'lucide-react';

export function Navigation() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-slate-950/80 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <NavLink to="/" className="flex items-center gap-3 font-bold text-xl text-slate-100 tracking-tight">
            <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center font-bold text-xl text-white">MP</div>
            <span>My Profil</span>
          </NavLink>
          
          <div className="flex items-center gap-8">
            <div className="hidden md:flex space-x-8 text-sm font-medium text-slate-400">
              <a href="/#portfolio" className="hover:text-white transition-colors">Portofolio</a>
              <a href="/#tech-stack" className="hover:text-white transition-colors">Tech Stack</a>
              <a href="/#contact" className="hover:text-white transition-colors">Kontak</a>
            </div>
            
            <div className="h-5 w-px bg-slate-800 hidden md:block"></div>
            
            <NavLink 
              to="/admin" 
              className={({ isActive }) => 
                `flex items-center gap-2 text-sm font-medium transition-colors ${
                  isActive ? 'text-indigo-400' : 'text-slate-400 hover:text-white'
                }`
              }
            >
              <LogIn className="h-4 w-4" />
              <span>Admin Panel</span>
            </NavLink>
          </div>
        </div>
      </div>
    </nav>
  );
}
