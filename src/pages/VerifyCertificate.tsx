import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, 
  Search, 
  Award, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  FileCheck,
  Calendar,
  User,
  BookOpen,
  ArrowRight
} from 'lucide-react';
import { courseService } from '../services/courseService';
import { userService } from '../services/userService';
import { Progress, Course, UserProfile } from '../types';
import { cn } from '../lib/utils';

const VerifyCertificate: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [certId, setCertId] = useState(searchParams.get('id') || '');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    progress: Progress;
    course: Course;
    user: UserProfile;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleVerify = async (idToVerify: string) => {
    if (!idToVerify.trim()) return;
    
    setLoading(true);
    setError(null);
    setResult(null);
    
    try {
      // Find progress by its ID (which is the certificate ID)
      const progress = await courseService.getProgressById(idToVerify);
      if (!progress || progress.status !== 'completed') {
        throw new Error('Certificado no encontrado o aún no completado.');
      }

      const course = (await courseService.getAllCourses()).find(c => c.id === progress.courseId);
      const user = await userService.getUserProfile(progress.userId);

      if (!course || !user) {
        throw new Error('Inconsistencia de datos en la verificación.');
      }

      setResult({ progress, course, user });
    } catch (err: any) {
      setError(err.message || 'Error al verificar el certificado.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (searchParams.get('id')) {
      handleVerify(searchParams.get('id')!);
    }
  }, [searchParams]);

  return (
    <div className="min-h-screen bg-[#0a0c10] text-white py-24">
      <div className="max-w-4xl mx-auto px-6">
        <div className="text-center mb-16">
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-20 h-20 bg-brand-red/10 rounded-3xl flex items-center justify-center mx-auto mb-8 border border-brand-red/20"
          >
            <ShieldCheck className="h-10 w-10 text-brand-red" />
          </motion.div>
          <h1 className="text-4xl lg:text-5xl font-black tracking-tight mb-4 uppercase italic">Verificación de <span className="text-brand-red">Títulos</span></h1>
          <p className="text-slate-400 font-medium max-w-2xl mx-auto">
            Sistema de validación criptográfica y académica de Skilltour Academy. Ingrese el código único del certificado para verificar su autenticidad.
          </p>
        </div>

        <div className="glass-card p-10 lg:p-12 border-white/5 bg-slate-900/20 mb-12">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-grow">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-500" />
              <input 
                type="text" 
                placeholder="Ingrese el código único del certificado (ID)..."
                value={certId}
                onChange={(e) => setCertId(e.target.value)}
                className="w-full pl-14 pr-6 py-5 bg-slate-900 border border-white/10 rounded-2xl focus:outline-none focus:border-brand-red/50 text-white font-bold transition-all"
                onKeyDown={(e) => e.key === 'Enter' && handleVerify(certId)}
              />
            </div>
            <button 
              onClick={() => handleVerify(certId)}
              disabled={loading}
              className="bg-brand-red text-white px-10 py-5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-brand-red-hover transition-all red-glow active:scale-95 disabled:opacity-50"
            >
              {loading ? 'Verificando...' : 'Validar'}
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {loading && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-20 text-center"
            >
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-red mx-auto mb-4"></div>
              <p className="text-slate-500 font-mono text-[10px] uppercase tracking-widest">Consultando blockchain académico...</p>
            </motion.div>
          )}

          {error && !loading && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card p-12 border-rose-500/20 bg-rose-500/5 text-center"
            >
              <XCircle className="h-16 w-16 text-rose-500 mx-auto mb-6" />
              <h2 className="text-2xl font-black text-white mb-2 uppercase italic">Certificado <span className="text-rose-500">No Válido</span></h2>
              <p className="text-slate-400 font-medium mb-8">{error}</p>
              <button 
                onClick={() => { setCertId(''); setError(null); }}
                className="text-brand-red font-black text-[10px] uppercase tracking-[0.3em] hover:underline"
              >
                Intentar de nuevo
              </button>
            </motion.div>
          )}

          {result && !loading && (
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              {/* Validation Success Banner */}
              <div className="glass-card p-10 border-emerald-500/20 bg-emerald-500/5 text-center overflow-hidden relative">
                <div className="absolute top-0 right-0 p-8 opacity-5">
                   <Award className="h-40 w-40 text-emerald-500" />
                </div>
                <CheckCircle2 className="h-16 w-16 text-emerald-500 mx-auto mb-6" />
                <h2 className="text-2xl font-black text-white mb-2 uppercase italic">Certificación <span className="text-emerald-500">Verificada</span></h2>
                <p className="text-slate-400 font-medium">Este documento es auténtico y ha sido emitido oficialmente por nuestra institución.</p>
              </div>

              {/* Data Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="glass-card p-8 border-white/5 space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center">
                      <User className="h-5 w-5 text-brand-red" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Estudiante</p>
                      <p className="text-xl font-bold text-white tracking-tight">{result.user.displayName || 'Estudiante Skilltour'}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center">
                      <BookOpen className="h-5 w-5 text-brand-red" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Curso Completado</p>
                      <p className="text-xl font-bold text-white tracking-tight">{result.course.title}</p>
                    </div>
                  </div>
                </div>

                <div className="glass-card p-8 border-white/5 space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center">
                      <Calendar className="h-5 w-5 text-brand-red" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Fecha de Emisión</p>
                      <p className="text-xl font-bold text-white tracking-tight">
                        {result.progress.completedAt ? new Date(result.progress.completedAt).toLocaleDateString() : 'N/A'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center">
                      <FileCheck className="h-5 w-5 text-brand-red" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">ID de Verificación</p>
                      <p className="text-xs font-mono font-bold text-slate-400 break-all">{result.progress.id}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="text-center pt-8">
                <Link 
                  to="/courses"
                  className="inline-flex items-center gap-3 text-brand-red font-black text-xs uppercase tracking-widest hover:gap-5 transition-all"
                >
                  Ver oferta académica
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-32 text-center">
         <p className="text-[10px] font-mono text-slate-600 uppercase tracking-[0.5em]">Skilltour Academy • Trust & Security • 2026</p>
      </div>
    </div>
  );
};

export default VerifyCertificate;
