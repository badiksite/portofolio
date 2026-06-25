import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { getWebsiteData } from '../lib/sheets';
import { ProfileData, PortfolioItem, DEFAULT_PROFILE } from '../types';
import { Mail, Phone, MapPin, Github, Linkedin, ExternalLink, Code, Database } from 'lucide-react';

const TECH_LOGOS = [
  { name: 'Google Drive', url: 'https://upload.wikimedia.org/wikipedia/commons/d/da/Google_Drive_logo.png' },
  { name: 'Spreadsheet', url: 'https://www.gstatic.com/images/branding/product/1x/sheets_2020q4_48dp.png' },
  { name: 'Apps Script', url: 'https://www.gstatic.com/images/branding/product/1x/apps_script_48dp.png' },
  { name: 'Google Gemini', url: 'https://upload.wikimedia.org/wikipedia/commons/8/8a/Google_Gemini_logo.svg' },
  { name: 'AI Studio', url: 'https://raw.githubusercontent.com/lobehub/lobe-icons/refs/heads/master/packages/static-png/light/aistudio.png' }
];

export function Home() {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getWebsiteData().then((data) => {
      setProfile(data.profile);
      setPortfolio(data.portfolio);
      if (data.isUsingFallback) {
        setError("Data dari Spreadsheet tidak dapat dimuat secara publik. Silakan buka Pengaturan Berbagi di Google Sheet Anda dan ubah akses menjadi 'Siapa saja yang memiliki link dapat melihat' (Anyone with the link can view). Menampilkan profil bawaan.");
      } else {
        setError(null);
      }
      setLoading(false);
    });
  }, []);

  if (loading || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 pt-28 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-col gap-6">
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 px-6 py-4 text-sm text-red-400 text-center rounded-2xl flex flex-col sm:flex-row gap-3 items-center justify-center">
          <div className="rounded-full w-8 h-8 flex items-center justify-center bg-red-500/20 flex-shrink-0">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
          </div>
          <div>{error}</div>
        </div>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Hero Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="lg:col-span-2 lg:row-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-8 flex flex-col justify-between"
        >
          <div>
            <span className="px-3 py-1 bg-indigo-500/10 text-indigo-400 text-xs font-bold rounded-full uppercase tracking-widest border border-indigo-500/20">
              {profile.title}
            </span>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-100 tracking-tight mt-6 leading-tight">
              Hello, I'm <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">{profile.name}</span>
            </h1>
            <p className="mt-6 text-slate-400 text-lg leading-relaxed max-w-md">
              {profile.about}
            </p>
          </div>
          <div className="flex gap-4 mt-8">
            <a href="#portfolio" className="inline-flex items-center justify-center px-6 py-3 bg-indigo-600 hover:bg-indigo-500 rounded-full text-sm font-semibold transition-all shadow-lg shadow-indigo-500/20 text-white">
              View Work
            </a>
            <a href="#contact" className="inline-flex items-center justify-center px-6 py-3 border border-slate-700 text-sm font-semibold rounded-full text-slate-300 bg-slate-800 hover:bg-slate-700 transition-colors">
              Contact Me
            </a>
          </div>
        </motion.div>

        {/* Profile Image Bento Box */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="lg:col-span-1 lg:row-span-2 bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden relative"
        >
          <img src={profile.profileImageUrl || 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=600&auto=format&fit=crop'} alt={profile.name || 'Profile'} className="object-cover w-full h-full min-h-[300px]" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 to-transparent"></div>
        </motion.div>

        {/* Tech Stack Bento */}
        <motion.div id="tech-stack" className="lg:col-span-1 lg:row-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-slate-200">Tech Stack</h3>
            <span className="text-[10px] text-slate-500 uppercase font-mono">Ecosystem</span>
          </div>
          <div className="grid grid-cols-2 gap-4 flex-grow content-start">
            {TECH_LOGOS.map((tech, idx) => (
              <motion.div 
                key={tech.name}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                title={tech.name}
                className="bg-slate-800/50 p-4 rounded-2xl flex flex-col items-center justify-center gap-2 hover:bg-slate-800 transition-all cursor-default group"
              >
                {tech.name === 'AI Studio' ? (
                   <div className="w-10 h-10 bg-white rounded-lg overflow-hidden flex items-center justify-center">
                     <img src={tech.url} alt={tech.name} className="w-full h-full object-cover" />
                   </div>
                ) : (
                  <img src={tech.url} alt={tech.name} className="w-10 h-10 object-contain group-hover:scale-110 transition-transform" />
                )}
                <span className="text-[10px] font-bold text-slate-300 text-center">{tech.name}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Portfolio Section */}
      <div id="portfolio" className="bg-slate-900 border border-slate-800 rounded-3xl p-8 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="text-center mb-12 relative z-10">
          <h2 className="text-3xl font-bold text-slate-100 mb-4">Featured Portofolio</h2>
          <p className="text-slate-400 max-w-2xl mx-auto">
            A selection of my best work, demonstrating expertise in frontend and backend development.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 relative z-10">
          {portfolio.length === 0 ? (
            <div className="col-span-full text-center text-slate-500 py-6 font-mono text-xs uppercase tracking-widest">
              [ No projects found ]
            </div>
          ) : (
            portfolio.map((item, idx) => (
              <motion.div 
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="bg-slate-800/40 border border-slate-700/50 rounded-2xl overflow-hidden hover:border-slate-600 hover:bg-slate-800/80 transition-all"
              >
                <div className="h-48 overflow-hidden bg-slate-950 position-relative group-hover:opacity-90">
                  <img src={item.imageUrl || 'https://lh3.googleusercontent.com/d/1TaSvO0uWmV5hv2WElceRuxcrLdD5mGEe'} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <div className="p-6">
                   <div className="text-[10px] text-indigo-400 font-mono mb-2">ID: {item.id}</div>
                  <h3 className="text-xl font-bold text-slate-200 mb-2">{item.title}</h3>
                  <p className="text-slate-400 text-sm mb-4 line-clamp-3 leading-relaxed">{item.description}</p>
                  
                  {item.techStack && (
                    <div className="flex flex-wrap gap-2 mb-6">
                      {item.techStack.split(',').map(tech => (
                        <span key={tech} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-bold tracking-widest uppercase bg-slate-950 border border-slate-800 text-slate-300">
                          {tech.trim()}
                        </span>
                      ))}
                    </div>
                  )}

                  {item.projectUrl && (
                    <a href={item.projectUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-400 hover:text-indigo-300 transition-colors">
                      View Project <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>

      {/* Contact Section */}
      <div id="contact" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 flex flex-col justify-between">
           <div>
            <h2 className="text-2xl font-bold text-slate-100 mb-2">Get In Touch</h2>
            <p className="text-slate-400 mb-8">Reach out for collaborations or inquiries.</p>
           </div>
           
          <div className="flex flex-col gap-4 mb-8">
            <a href={`mailto:${profile.email}`} className="flex items-center gap-4 text-slate-300 hover:text-indigo-400 transition-colors bg-slate-800/50 p-4 rounded-2xl border border-slate-700/50">
              <Mail className="h-5 w-5 text-indigo-400" />
              <span className="font-medium text-sm">{profile.email}</span>
            </a>
            {profile.phone && (
              <a href={`tel:${profile.phone}`} className="flex items-center gap-4 text-slate-300 hover:text-indigo-400 transition-colors bg-slate-800/50 p-4 rounded-2xl border border-slate-700/50">
                <Phone className="h-5 w-5 text-indigo-400" />
                <span className="font-medium text-sm">{profile.phone}</span>
              </a>
            )}
            {profile.location && (
              <div className="flex items-center gap-4 text-slate-300 bg-slate-800/50 p-4 rounded-2xl border border-slate-700/50">
                <MapPin className="h-5 w-5 text-indigo-400" />
                <span className="font-medium text-sm">{profile.location}</span>
              </div>
            )}
          </div>
          
          <div className="flex gap-4">
             {profile.github && (
              <a href={profile.github} target="_blank" rel="noopener noreferrer" className="w-12 h-12 bg-slate-800 rounded-2xl flex items-center justify-center text-slate-400 hover:text-indigo-400 hover:bg-slate-700 transition-all">
                 <Github className="h-5 w-5" />
              </a>
            )}
            {profile.linkedin && (
              <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="w-12 h-12 bg-slate-800 rounded-2xl flex items-center justify-center text-slate-400 hover:text-indigo-400 hover:bg-slate-700 transition-all">
                <Linkedin className="h-5 w-5" />
              </a>
            )}
          </div>
        </div>

         <div className="grid grid-rows-2 gap-6">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 flex items-center justify-between">
               <div className="space-y-2">
                 <p className="text-xs text-slate-500 uppercase tracking-widest font-mono">Connected Database</p>
                 <p className="text-sm font-semibold text-slate-200 truncate w-64">Google Sheets API</p>
                 <div className="flex gap-4 pt-2">
                   <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
                      <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]"></div> LIVE
                   </div>
                 </div>
               </div>
               <div className="w-12 h-12 bg-slate-800 rounded-2xl flex items-center justify-center text-indigo-400">
                  <Database className="h-5 w-5" />
               </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col justify-center items-center text-center">
              <div className="text-4xl font-extrabold text-slate-100">99.9%</div>
              <div className="text-[10px] text-slate-500 uppercase tracking-widest mt-2 font-mono">Uptime Support</div>
              <div className="mt-4 w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                <div className="w-[99%] h-full bg-gradient-to-r from-indigo-600 to-cyan-400"></div>
              </div>
            </div>
         </div>
      </div>
      
      <footer className="mt-8 flex flex-col md:flex-row justify-between items-center text-[10px] text-slate-600 font-mono gap-4">
        <div>&copy; {new Date().getFullYear()} {profile.name}. ALL RIGHTS RESERVED.</div>
        <div className="flex gap-4">
          <span>ENCRYPTED_AES256</span>
          <span>APPS_SCRIPT_ENGINE_V8</span>
        </div>
      </footer>
    </div>
  );
}
