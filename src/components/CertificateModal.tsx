import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { QRCodeCanvas } from 'qrcode.react';
import { Award, ShieldCheck, Printer, X, Download, Share2 } from 'lucide-react';
import { courseService } from '../services/courseService';
import { db } from '../lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { Course, Progress } from '../types';
import { cn } from '../lib/utils';
import { generatePDF } from '../lib/pdfUtils';
import { toast } from 'react-hot-toast';

interface UserData {
  displayName: string;
  email: string;
}

interface CertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  progressId: string;
}

const CertificateModal: React.FC<CertificateModalProps> = ({ isOpen, onClose, progressId }) => {
  const [loading, setLoading] = useState(true);
  const [course, setCourse] = useState<Course | null>(null);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [student, setStudent] = useState<UserData | null>(null);
  const [directorName, setDirectorName] = useState('Johan Academy');
  const [downloading, setDownloading] = useState(false);
  const certificateRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!isOpen || !progressId) return;
      setLoading(true);
      try {
        const progDoc = await getDoc(doc(db, 'progress', progressId));
        if (progDoc.exists()) {
          const progData = { id: progDoc.id, ...progDoc.data() } as Progress;
          setProgress(progData);
          
          const [courseData, userDoc] = await Promise.all([
            courseService.getCourseById(progData.courseId),
            getDoc(doc(db, 'users', progData.userId))
          ]);
          
          setCourse(courseData);
          if (userDoc.exists()) setStudent(userDoc.data() as UserData);

          // Fetch Global Settings
          const settingsDoc = await getDoc(doc(db, 'settings', 'general'));
          if (settingsDoc.exists() && settingsDoc.data().academicDirector) {
            setDirectorName(settingsDoc.data().academicDirector);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [isOpen, progressId]);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = async () => {
    if (!student || !course) return;
    setDownloading(true);
    const toastId = toast.loading('Generando PDF de alta complejidad...');
    try {
      // Small delay to ensure QR code and fonts are fully finalized in the DOM
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Clear any potential oklch contamination by ensuring hex values
      await generatePDF('certificate-container', `Certificado_${student.displayName.replace(/\s+/g, '_')}`);
      toast.success('¡Diploma descargado satisfactoriamente!', { id: toastId });
    } catch (error) {
      console.error(error);
      toast.error('Error al generar PDF. Prueba usando la opción Imprimir -> Guardar como PDF.', { id: toastId });
    } finally {
      setDownloading(false);
    }
  };

  const verificationUrl = `${window.location.origin}/verify?id=${progressId}`;

  return (
    <AnimatePresence>
      {isOpen && (
        <div id="certificate-modal-root" className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#0a0c10]/95 backdrop-blur-md"
          />
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-5xl bg-slate-900 rounded-3xl border border-white/10 overflow-hidden shadow-2xl flex flex-col max-h-[95vh]"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-white/5 bg-white/[0.02]">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-brand-red/10 rounded-lg">
                  <Award className="h-5 w-5 text-brand-red" />
                </div>
                <h3 className="text-white font-bold">Vista Previa de Credencial</h3>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={handleDownloadPDF}
                  disabled={downloading}
                  className="hidden sm:flex items-center gap-2 bg-brand-red text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-brand-red-hover transition-colors shadow-lg active:scale-95 disabled:opacity-50"
                >
                  <Download className="h-4 w-4" />
                  {downloading ? 'Generando...' : 'Descargar PDF'}
                </button>
                <button 
                  onClick={handlePrint}
                  className="hidden sm:flex items-center gap-2 bg-white/5 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-white/10 transition-colors border border-white/5"
                >
                  <Printer className="h-4 w-4" />
                  Imprimir
                </button>
                <button 
                  onClick={onClose}
                  className="p-2 text-slate-400 hover:text-white transition-colors"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="flex-grow overflow-auto p-4 sm:p-10 bg-slate-950/50">
              {loading ? (
                <div className="h-[400px] flex flex-col items-center justify-center gap-4">
                  <div className="w-12 h-12 border-4 border-brand-red/20 border-t-brand-red rounded-full animate-spin"></div>
                  <p className="text-slate-500 font-mono text-[10px] uppercase tracking-widest">Generando Documento...</p>
                </div>
              ) : (
                <div 
                  id="certificate-container"
                  ref={certificateRef}
                  className="relative mx-auto"
                  style={{ 
                    fontFamily: "'Inter', sans-serif",
                    backgroundColor: '#ffffff',
                    aspectRatio: '1.414 / 1',
                    width: '100%',
                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                    overflow: 'hidden',
                    borderRadius: '2px',
                    position: 'relative'
                  }}
                >
                  {/* Base Frame SVG layer */}
                  <div 
                    className="absolute inset-0 pointer-events-none z-0"
                    style={{ 
                      backgroundImage: 'url(/assets/diplomas/certificate_frame.svg)',
                      backgroundSize: '100% 100%',
                      backgroundRepeat: 'no-repeat'
                    }}
                  ></div>

                  <div className="relative z-10 h-full flex flex-col items-center justify-between p-12 sm:p-24 text-center text-[#0A0C10]">
                    <div className="flex flex-col items-center mt-2">
                      <div className="flex items-center gap-3 mb-6">
                        <div className="w-12 h-12 flex items-center justify-center rounded-xl rotate-45" style={{ backgroundColor: '#0A0C10' }}>
                          <Award className="h-8 w-8 -rotate-45" style={{ color: '#ff004c' }} />
                        </div>
                        <div className="text-left font-sans">
                          <h4 className="font-black text-xl tracking-tighter leading-none" style={{ color: '#0A0C10' }}>SKILLTOUR</h4>
                          <p className="font-bold text-[9px] uppercase tracking-[0.4em] leading-none mt-1" style={{ color: '#ff004c' }}>ACADEMY</p>
                        </div>
                      </div>
                      <div className="h-px w-64" style={{ backgroundColor: '#f1f5f9' }}></div>
                    </div>
  
                    <div className="flex-grow flex flex-col items-center justify-center -mt-8">
                      <p className="font-black text-[10px] tracking-[0.5em] uppercase mb-10" style={{ color: '#94a3b8' }}>Certificado de Finalización</p>
                      
                      <div className="space-y-2 mb-10">
                        <p className="italic font-serif text-lg" style={{ color: '#64748b' }}>Se otorga con distinción el presente título a</p>
                        <h1 className="text-6xl font-serif font-black tracking-tight py-4" style={{ fontFamily: "'Playfair Display', serif", color: '#0A0C10' }}>
                          {student?.displayName}
                        </h1>
                      </div>
  
                      <div className="max-w-2xl mx-auto space-y-6">
                        <p className="font-medium text-sm leading-relaxed px-8" style={{ color: '#64748b' }}>
                          Por demostrar un dominio excepcional y completar con éxito todos los módulos requeridos y la evaluación final de alta complejidad en:
                        </p>
                        <h2 className="text-3xl font-black uppercase tracking-tight px-8 py-3 border-y" style={{ backgroundColor: '#f8fafc', borderColor: '#f1f5f9', color: '#0A0C10' }}>
                          {course?.title}
                        </h2>
                      </div>
                    </div>
  
                    <div className="w-full flex items-end justify-between px-4">
                      <div className="text-left flex items-center gap-6">
                        <div className="p-2 border-2 rounded-xl bg-white shadow-lg qrcode-container" style={{ borderColor: '#0A0C10' }}>
                          <QRCodeCanvas 
                            value={verificationUrl} 
                            size={75} 
                            level="H" 
                            includeMargin={false}
                          />
                        </div>
                        <div>
                          <p className="text-[#0A0C10] text-[9px] font-black uppercase tracking-widest mb-1">Verificación Oficial</p>
                          <p className="text-[10px] font-mono break-all max-w-[120px]" style={{ color: '#94a3b8' }}>{progressId}</p>
                        </div>
                      </div>
  
                      <div className="absolute left-1/2 -translate-x-1/2 bottom-12">
                        <div className="w-20 h-20 rounded-full border-4 flex items-center justify-center" style={{ borderColor: '#ff004c', boxShadow: '0 10px 15px -3px rgba(255, 0, 76, 0.1)' }}>
                           <ShieldCheck className="h-8 w-8" style={{ color: '#ff004c' }} />
                        </div>
                      </div>
  
                      <div className="text-center w-48">
                        <div className="h-14 flex items-end justify-center mb-1">
                          <span className="font-serif italic text-4xl text-[#0A0C10] opacity-80" style={{ fontFamily: "'Dancing Script', cursive" }}>
                            {directorName}
                          </span>
                        </div>
                        <div className="h-px w-full mb-1" style={{ backgroundColor: '#cbd5e1' }}></div>
                        <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#0A0C10]">Dirección Académica</p>
                        <p className="text-[8px] font-medium tracking-widest mt-0.5 uppercase" style={{ color: '#94a3b8' }}>Sello de Autenticidad</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer (Mobile Actions) */}
            <div className="p-6 border-t border-white/5 bg-white/[0.02] sm:hidden">
              <button 
                onClick={handlePrint}
                className="w-full flex items-center justify-center gap-2 bg-brand-red text-white py-4 rounded-2xl font-bold transition-all shadow-lg shadow-brand-red/20 active:scale-95"
              >
                <Printer className="h-5 w-5" />
                Imprimir o Guardar PDF
              </button>
            </div>
          </motion.div>

          <style>{`
            @import url('https://fonts.googleapis.com/css2?family=Dancing+Script:wght@700&family=Playfair+Display:ital,wght@0,700;0,900;1,400&display=swap');
            
            @media print {
              @page {
                size: landscape;
                margin: 0;
              }
              body { 
                visibility: hidden !important;
                background: white !important; 
                margin: 0 !important; 
              }
              #certificate-modal-root { 
                visibility: visible !important;
                position: fixed !important; 
                top: 0 !important;
                left: 0 !important;
                width: 100% !important; 
                height: 100% !important;
                display: flex !important;
                align-items: center !important;
                justify-content: center !important;
                background: white !important;
                z-index: 99999 !important;
              }
              #certificate-container {
                visibility: visible !important;
                position: relative !important;
                width: 100vw !important;
                height: 100vh !important;
                aspect-ratio: 1.414/1 !important;
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
              }
              /* Hide modal header, footer and close buttons */
              #certificate-modal-root > div:not(#certificate-container),
              #certificate-modal-root button,
              .no-print { 
                display: none !important; 
              }
            }
          `}</style>
        </div>
      )}
    </AnimatePresence>
  );
};

export default CertificateModal;
