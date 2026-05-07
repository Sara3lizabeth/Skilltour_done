import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, Target, Eye, Heart } from 'lucide-react';
import { adminService } from '../services/adminService';

const Footer: React.FC = () => {
  const [info, setInfo] = useState<{mission: string; vision: string; values: string} | null>(null);

  useEffect(() => {
    adminService.getInstitutionalInfo()
      .then(setInfo)
      .catch(() => {});
  }, []);

  return (
    <footer className="bg-slate-950 text-slate-300 py-20 border-t border-white/5">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-16">
          <div className="lg:col-span-2 space-y-8">
            <div className="flex items-center space-x-3 text-white">
              <div className="p-2 bg-brand-red rounded-lg">
                <GraduationCap className="h-6 w-6 text-white" />
              </div>
              <span className="text-2xl font-black tracking-tighter">Skilltour Academy</span>
            </div>
            <p className="text-slate-400 max-w-md leading-relaxed font-medium">
              Formación técnica de alto nivel impulsada por innovación tecnológica. Forjando el futuro de los profesionales digitales con estándares de excelencia global.
            </p>
          </div>
          
          <div>
            <h3 className="text-white font-black text-xs uppercase tracking-[0.2em] mb-8 underline underline-offset-8 decoration-brand-red decoration-2">Explorar</h3>
            <ul className="space-y-4 text-sm font-bold">
              <li><Link to="/courses" className="hover:text-brand-red transition-all flex items-center gap-2 group"><div className="w-1.5 h-1.5 rounded-full bg-brand-red/30 group-hover:bg-brand-red"></div>Catálogo de Cursos</Link></li>
              <li><Link to="/dashboard" className="hover:text-brand-red transition-all flex items-center gap-2 group"><div className="w-1.5 h-1.5 rounded-full bg-brand-red/30 group-hover:bg-brand-red"></div>Centro de Aprendizaje</Link></li>
              <li><Link to="/profile?tab=certificates" className="hover:text-brand-red transition-all flex items-center gap-2 group"><div className="w-1.5 h-1.5 rounded-full bg-brand-red/30 group-hover:bg-brand-red"></div>Mis Diplomas</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-black text-xs uppercase tracking-[0.2em] mb-8 underline underline-offset-8 decoration-brand-red decoration-2">Legal</h3>
            <ul className="space-y-4 text-sm font-bold">
              <li><Link to="/terms" className="text-slate-500 hover:text-white transition-colors">Términos de Servicio</Link></li>
              <li><Link to="/privacy" className="text-slate-500 hover:text-white transition-colors">Política de Privacidad</Link></li>
              <li><Link to="/verify" className="text-slate-500 hover:text-white transition-colors">Verificación de Títulos</Link></li>
            </ul>
          </div>
        </div>
        
        <div className="mt-24 pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-6 text-[10px] font-mono tracking-widest uppercase text-slate-600 font-bold">
          <p>© {new Date().getFullYear()} SKILLTOUR ACADEMY • WORLDWIDE EDUCATION</p>
          <div className="flex items-center gap-6">
            <span className="hover:text-brand-red cursor-pointer transition-colors">Instagram</span>
            <span className="hover:text-brand-red cursor-pointer transition-colors">LinkedIn</span>
            <span className="hover:text-brand-red cursor-pointer transition-colors">Twitter</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
