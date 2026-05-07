import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { cn } from '../lib/utils';
import { 
  ChevronLeft, 
  PlayCircle, 
  CheckCircle, 
  Lock, 
  Award, 
  Menu, 
  X,
  ChevronRight,
  BookOpen,
  ClipboardCheck,
  CheckCircle2,
  Trophy,
  Sparkles,
  Eye,
  RotateCcw,
  Clock,
  Layers,
  FileText
} from 'lucide-react';
import { deleteField } from 'firebase/firestore';
import { courseService } from '../services/courseService';
import { useAuth } from '../context/AuthContext';
import { Course, Module, Lesson, Progress, Exam, Question } from '../types';
import { toast } from 'react-hot-toast';
import ReactMarkdown from 'react-markdown';
import confetti from 'canvas-confetti';
import CertificateModal from '../components/CertificateModal';

const CourseView: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [course, setCourse] = useState<Course | null>(null);
  const [modules, setModules] = useState<Module[]>([]);
  const [lessons, setLessons] = useState<Record<string, Lesson[]>>({});
  const [progress, setProgress] = useState<Progress | null>(null);
  const [currentLesson, setCurrentLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showExam, setShowExam] = useState(false);
  const [showCertModal, setShowCertModal] = useState(false);
  const [exam, setExam] = useState<Exam | null>(null);

  const [progressPercent, setProgressPercent] = useState(0);
  const [totalLessonsCount, setTotalLessonsCount] = useState(0);
  const [completedLessonsCount, setCompletedLessonsCount] = useState(0);
  const [exams, setExams] = useState<Exam[]>([]);

  useEffect(() => {
    const updateCalculatedProgress = async () => {
      if (progress && courseId) {
        const percent = await courseService.calculateCourseProgress(progress, courseId);
        setProgressPercent(percent);
        
        // Update local counts for UI - filter valid lessons
        const allCourseLessonIds = new Set<string>();
        Object.values(lessons).flat().forEach(l => allCourseLessonIds.add(l.id));
        const validCompleted = progress.completedLessons.filter(id => allCourseLessonIds.has(id)).length;
        
        setCompletedLessonsCount(validCompleted);
      }
    };
    updateCalculatedProgress();
  }, [progress, courseId, exams, lessons]);

  useEffect(() => {
    const checkCompletion = () => {
      if (progress?.status === 'completed') {
        setShowExam(true);
      }
    };
    checkCompletion();
  }, [progress?.status]);

  useEffect(() => {
    if (courseId && user) {
      const loadData = async () => {
        try {
          const c = await courseService.getCourseById(courseId);
          if (!c) return;
          setCourse(c);

          const p = await courseService.getProgress(user.uid, courseId);
          if (!p) {
            await courseService.enrollUser(user.uid, courseId);
            const newP = await courseService.getProgress(user.uid, courseId);
            setProgress(newP);
          } else {
            setProgress(p);
          }

          const mods = await courseService.getModules(courseId);
          setModules(mods);

          const lessonMap: Record<string, Lesson[]> = {};
          let firstLesson: Lesson | null = null;
          let totalLCount = 0;
          for (const mod of mods) {
            const modLessons = await courseService.getLessons(courseId, mod.id);
            lessonMap[mod.id] = modLessons;
            totalLCount += modLessons.length;
            if (!firstLesson && modLessons.length > 0) firstLesson = modLessons[0];
          }
          setLessons(lessonMap);
          setTotalLessonsCount(totalLCount);
          setCurrentLesson(firstLesson);

          const courseExams = await courseService.getExams(courseId);
          setExams(courseExams);
          if (courseExams.length > 0) setExam(courseExams[0]);

        } catch (error) {
          console.error(error);
        } finally {
          setLoading(false);
        }
      };
      loadData();
    }
  }, [courseId, user]);

  const toggleLessonCompletion = async (lId: string) => {
    if (!progress || !currentLesson) return;
    const isCompleted = progress.completedLessons.includes(lId);
    let newList;
    
    if (isCompleted) {
      newList = progress.completedLessons.filter(id => id !== lId);
      toast.success('Estado actualizado: No completada');
    } else {
      newList = [...progress.completedLessons, lId];
      toast.success('¡Lección completada!');
      
      // Auto navigation to next lesson
      const allLessons = modules.flatMap(m => lessons[m.id] || []);
      const currentIndex = allLessons.findIndex(l => l.id === lId);
      if (currentIndex !== -1 && currentIndex < allLessons.length - 1) {
        const nextLesson = allLessons[currentIndex + 1];
        setTimeout(() => {
          setCurrentLesson(nextLesson);
          setShowExam(false);
          window.scrollTo(0, 0);
        }, 800);
      }
    }
    
    await courseService.updateProgress(progress.id, { completedLessons: newList });
    setProgress({ ...progress, completedLessons: newList });

    // Check if ALL exams and lessons are done to mark as completed
    const allExams = await courseService.getExams(courseId!);
    const modulesData = await courseService.getModules(courseId!);
    let totalLCount = 0;
    for (const mod of modulesData) {
      const modLessons = await courseService.getLessons(courseId!, mod.id);
      totalLCount += modLessons.length;
    }

    let passedExams = 0;
    if (progress.examResults) {
      for (const e of allExams) {
        const s = progress.examResults[e.id];
        if (s !== undefined && s >= e.passingScore) passedExams++;
      }
    }

    if (newList.length === totalLCount && passedExams === allExams.length) {
      const now = new Date().toISOString();
      await courseService.updateProgress(progress.id, { 
        status: 'completed',
        completedAt: now 
      });
      setProgress(prev => prev ? { ...prev, status: 'completed', completedAt: now } : null);
      toast.success('¡Curso completado al 100%! Has obtenido tu certificado.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0a0c10]">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-brand-red/10 border-t-brand-red rounded-full animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-8 h-8 bg-brand-red/20 rounded-full animate-pulse"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!course) return <div className="text-white p-20 text-center uppercase font-mono tracking-widest text-xs">Error: Curso no identificado.</div>;

  return (
    <div className="flex h-[calc(100vh-4rem)] overflow-hidden bg-[#050608]">
      {/* Sidebar Content List - Enhanced Design */}
      <aside className={cn(
        "bg-[#0a0c10] border-r border-white/5 overflow-y-auto transition-all duration-500 ease-in-out relative z-40",
        sidebarOpen ? "w-[22rem]" : "w-0"
      )}>
        <div className="absolute inset-0 bg-gradient-to-b from-brand-red/5 to-transparent pointer-events-none opacity-30"></div>
        
        <div className="relative p-7 border-b border-white/5 bg-slate-900/10">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-black text-brand-red uppercase tracking-[0.3em] font-mono">Curriculum</span>
            <span className="text-[10px] font-mono text-white/40 uppercase tracking-widest bg-white/5 px-2 py-0.5 rounded border border-white/5">
              {completedLessonsCount}/{totalLessonsCount} Lecciones
            </span>
          </div>
          <h2 className="font-extrabold text-white tracking-tight leading-snug line-clamp-2 mb-6 text-lg">{course.title}</h2>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-white/30 font-bold uppercase tracking-widest flex items-center gap-2">
                <Layers className="h-3 w-3" />
                Tu Progreso
              </span>
              <span className={cn(
                "text-xs font-black font-mono",
                progressPercent === 100 ? "text-emerald-400" : "text-brand-red"
              )}>
                {progressPercent}%
              </span>
            </div>
            <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden border border-white/[0.02]">
              <div 
                className="bg-brand-red h-full transition-all duration-1000 ease-out shadow-[0_0_15px_rgba(255,0,76,0.5)]" 
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>
        
        <div className="py-8 space-y-2">
          {modules.map((mod, modIdx) => (
            <div key={mod.id} className="group/mod">
              <div className="px-7 py-3 flex items-center justify-between text-[#3b4252] group-hover/mod:text-white/60 transition-colors cursor-default">
                <div className="flex items-center gap-4">
                  <span className="text-[9px] font-mono opacity-40 font-bold">0{modIdx + 1}</span>
                  <span className="text-[10px] font-black tracking-widest uppercase truncate max-w-[14rem]">
                    {mod.title}
                  </span>
                </div>
                <ChevronRight className="h-3 w-3 opacity-20" />
              </div>
              
              <div className="space-y-1">
                {lessons[mod.id]?.map((lesson) => (
                  <button
                    key={lesson.id}
                    onClick={() => {
                      setCurrentLesson(lesson);
                      setShowExam(false);
                    }}
                    className={cn(
                      "w-full flex items-center px-7 py-4 text-xs transition-all text-left relative overflow-hidden group/item",
                      currentLesson?.id === lesson.id 
                        ? "bg-white/[0.03] text-white border-l-2 border-brand-red" 
                        : "text-slate-500 hover:text-slate-200 hover:bg-white/[0.02] border-l-2 border-transparent"
                    )}
                  >
                    <div className="mr-5 shrink-0 flex items-center justify-center">
                      {progress?.completedLessons.includes(lesson.id) ? (
                        <div className="w-5 h-5 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400 border border-emerald-500/20">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        </div>
                      ) : (
                        <div className={cn(
                          "w-5 h-5 rounded-full flex items-center justify-center border transition-all duration-300",
                          currentLesson?.id === lesson.id 
                            ? "border-brand-red bg-brand-red text-white shadow-[0_0_10px_rgba(255,0,76,0.3)]" 
                            : "border-white/10 bg-white/5 text-slate-500 group-hover/item:border-brand-red/40 group-hover/item:text-brand-red"
                        )}>
                          <PlayCircle className="h-3 w-3" />
                        </div>
                      )}
                    </div>
                    
                    <div className="flex flex-col">
                      <span className={cn(
                        "font-bold transition-colors truncate max-w-[12rem]",
                        currentLesson?.id === lesson.id ? "text-white" : ""
                      )}>
                        {lesson.title}
                      </span>
                      <div className="flex items-center gap-3 mt-1 opacity-40">
                         <div className="flex items-center gap-1">
                            <Clock className="h-2 w-2" />
                            <span className="text-[8px] font-mono">15m</span>
                         </div>
                         <div className="w-1 h-1 bg-white/20 rounded-full"></div>
                         <span className="text-[8px] uppercase tracking-widest font-black">Video</span>
                      </div>
                    </div>

                    {currentLesson?.id === lesson.id && (
                      <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-brand-red rounded-l-full blur-[2px]"></div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          ))}

          {exam && (
            <div className="px-7 pt-12 pb-20">
              <button
                onClick={() => {
                  setShowExam(true);
                  setCurrentLesson(null);
                }}
                className={cn(
                  "w-full flex items-center justify-between p-5 rounded-2xl text-[10px] font-black transition-all border uppercase tracking-[0.2em] group relative overflow-hidden",
                  showExam 
                    ? "bg-brand-red border-brand-red text-white shadow-[0_0_30px_rgba(255,0,76,0.4)]" 
                    : "bg-slate-900/40 border-white/5 text-brand-red hover:border-brand-red/50 hover:bg-brand-red/5"
                )}
              >
                <div className="flex items-center relative z-10">
                  <Trophy className={cn("h-4 w-4 mr-4", showExam ? "text-white" : "text-brand-red")} />
                  Evaluación Certificable
                </div>
                <ChevronRight className={cn("h-3.5 w-3.5 transition-transform relative z-10", showExam ? "rotate-90" : "group-hover:translate-x-1")} />
                {showExam && (
                  <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent animate-pulse"></div>
                )}
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content Area - Cinematic Feel */}
      <div className="flex-grow flex flex-col h-full bg-[#050608] relative overflow-hidden">
        {/* Sidebar Toggle Floating Button */}
        <button 
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="absolute top-1/2 -left-3 -translate-y-1/2 z-50 bg-[#0a0c10] border border-white/10 rounded-full p-2.5 shadow-[0_0_20px_rgba(0,0,0,0.5)] text-slate-400 hover:text-white hover:border-brand-red/50 transition-all active:scale-90"
        >
          {sidebarOpen ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
        </button>

        <div className="flex-grow overflow-y-auto scrollbar-hide">
          {showExam ? (
            <div className="max-w-4xl mx-auto py-20 px-8">
              <div className="glass-card p-12 border-white/5 bg-[#0a0c10]/40 backdrop-blur-2xl shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-brand-red"></div>
                <ExamView 
                  exam={exam!} 
                  progress={progress!} 
                  onStatusChange={(status) => setProgress({...progress!, status})} 
                  onShowCert={() => setShowCertModal(true)}
                />
              </div>
            </div>
          ) : currentLesson ? (
            <div className="flex flex-col h-full">
              {/* Cinematic Video Container */}
              <div className="w-full bg-black relative group aspect-video lg:aspect-auto lg:h-[70vh] flex items-center justify-center overflow-hidden border-b border-white/5">
                {currentLesson.videoUrl ? (
                  <iframe
                    src={currentLesson.videoUrl.replace('watch?v=', 'embed/')}
                    className="w-full h-full object-cover opacity-90 transition-opacity duration-1000 group-hover:opacity-100"
                    allowFullScreen
                  ></iframe>
                ) : (
                  <div className="flex flex-col items-center gap-6 text-slate-700">
                    <PlayCircle className="h-20 w-20 opacity-10 animate-pulse" />
                    <p className="font-mono text-[10px] uppercase tracking-[0.5em] font-black">Sin contenido audiovisual</p>
                  </div>
                )}
                
                {/* Overlay gradient for focus */}
                <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black to-transparent pointer-events-none"></div>
              </div>

              {/* Lesson Info Header */}
              <div className="max-w-6xl mx-auto w-full py-12 px-8 lg:px-16 grid grid-cols-1 lg:grid-cols-3 gap-16">
                <div className="lg:col-span-2 space-y-10">
                  <div>
                    <div className="flex items-center gap-4 mb-6">
                      <span className="px-3 py-1 bg-brand-red text-white text-[9px] font-black uppercase tracking-[0.2em] rounded">Clase Actual</span>
                      <div className="h-px w-20 bg-white/10"></div>
                      <span className="text-[10px] text-white/30 font-bold uppercase tracking-widest flex items-center gap-2">
                        <Clock className="h-3 w-3" />
                        Tiempo estimado: 24 min
                      </span>
                    </div>
                    <h1 className="text-4xl lg:text-6xl font-black text-white tracking-tighter leading-none mb-8">
                      {currentLesson.title}
                    </h1>
                  </div>

                  <div className="prose prose-invert prose-brand max-w-none prose-lg">
                    <div className="flex items-center gap-3 mb-8 pb-4 border-b border-white/5">
                      <Sparkles className="h-5 w-5 text-brand-red animate-pulse" />
                      <h3 className="text-xs font-black text-white uppercase tracking-[0.3em]">Resumen y Objetivos</h3>
                    </div>
                    <div 
                      className="text-slate-400 leading-relaxed font-medium text-lg space-y-6 first-letter:text-5xl first-letter:font-black first-letter:text-brand-red first-letter:mr-3 first-letter:float-left"
                      dangerouslySetInnerHTML={{ __html: currentLesson.content }}
                    />
                    
                    {/* Bottom Completion Button */}
                    <div className="mt-16 pt-12 border-t border-white/5">
                      <button 
                        onClick={() => toggleLessonCompletion(currentLesson.id)}
                        className={cn(
                          "flex items-center justify-center gap-4 py-5 px-10 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-2xl active:scale-95 border-2",
                          progress?.completedLessons.includes(currentLesson.id)
                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                            : "bg-brand-red border-brand-red text-white hover:bg-brand-red-hover red-glow"
                        )}
                      >
                        {progress?.completedLessons.includes(currentLesson.id) ? (
                          <>
                            <CheckCircle2 className="h-5 w-5" />
                            Lección Completada
                          </>
                        ) : (
                          <>
                            <PlayCircle className="h-5 w-5" />
                            Finalizar Lección
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Sidebar Actions */}
                <div className="space-y-8">
                  <div className="glass-card p-10 bg-white/[0.02] border-white/5 backdrop-blur-xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-5 translate-x-4 -translate-y-4 group-hover:translate-x-0 group-hover:translate-y-0 transition-transform duration-700">
                       <CheckCircle className="h-32 w-32" />
                    </div>
                    
                    <h3 className="text-[10px] font-black text-white uppercase tracking-[0.3em] mb-10 pb-4 border-b border-white/5">Controles de Clase</h3>
                    
                    <button 
                      onClick={() => toggleLessonCompletion(currentLesson.id)}
                      className={cn(
                        "w-full flex items-center justify-center gap-4 py-5 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-2xl active:scale-95 border-2",
                        progress?.completedLessons.includes(currentLesson.id)
                          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                          : "bg-brand-red border-brand-red text-white hover:bg-brand-red-hover red-glow"
                      )}
                    >
                      {progress?.completedLessons.includes(currentLesson.id) ? (
                        <>
                          <CheckCircle2 className="h-5 w-5" />
                          Lección Completada
                        </>
                      ) : (
                        <>
                          <PlayCircle className="h-5 w-5" />
                          Finalizar Lección
                        </>
                      )}
                    </button>

                    <div className="mt-12 space-y-6">
                       <div className="flex items-center justify-between">
                          <h4 className="text-[10px] font-black text-brand-red uppercase tracking-widest flex items-center gap-2">
                             <Award className="h-4 w-4" />
                             Certificación
                          </h4>
                       </div>
                       
                       <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
                          Completa todas las lecciones de este curso para habilitar el examen final y obtener tu certificado con validez internacional.
                       </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-slate-400 p-12 text-center relative overflow-hidden">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[40rem] h-[40rem] bg-brand-red/5 blur-[100px] rounded-full"></div>
              
              <div className="w-24 h-24 bg-[#0a0c10] rounded-[2.5rem] flex items-center justify-center mb-10 border border-white/10 shadow-2xl relative z-10">
                <BookOpen className="h-10 w-10 text-brand-red" />
              </div>
              <h2 className="text-4xl font-black text-white mb-4 tracking-tighter relative z-10">Ruta de Aprendizaje</h2>
              <p className="max-w-md text-sm text-slate-500 leading-relaxed font-medium relative z-10">
                Tu viaje hacia el conocimiento especializado comienza aquí. Selecciona un módulo del panel lateral para desplegar las sesiones de entrenamiento.
              </p>
            </div>
          )}
        </div>

        {/* Global Floating Modals */}
        {progress && (
          <CertificateModal 
            isOpen={showCertModal} 
            onClose={() => setShowCertModal(false)} 
            progressId={progress.id} 
          />
        )}
      </div>
    </div>
  );
};

const ExamView: React.FC<{ exam: Exam, progress: Progress, onStatusChange: (status: 'completed' | 'enrolled') => void, onShowCert: () => void }> = ({ exam, progress, onStatusChange, onShowCert }) => {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [isRetaking, setIsRetaking] = useState(false);

  const handleSubmit = async () => {
    let correctCount = 0;
    exam.questions.forEach((q) => {
      if (answers[q.id] === q.correctAnswer) {
        correctCount++;
      }
    });

    const finalScore = Math.round((correctCount / exam.questions.length) * 100);
    setScore(finalScore);
    setSubmitted(true);
    setIsRetaking(false);

    if (finalScore >= exam.passingScore) {
      const now = new Date().toISOString();
      const updatedExamResults = {
        ...(progress.examResults || {}),
        [exam.id]: finalScore
      };
      
      await courseService.updateProgress(progress.id, { 
        examResults: updatedExamResults
      });
      
      // Check if ALL exams and lessons are done to mark as completed
      const allExams = await courseService.getExams(progress.courseId);
      const modules = await courseService.getModules(progress.courseId);
      let totalLessons = 0;
      for (const mod of modules) {
        const lessons = await courseService.getLessons(progress.courseId, mod.id);
        totalLessons += lessons.length;
      }
      
      const completedLessons = progress.completedLessons.length;
      let passedExams = 0;
      for (const e of allExams) {
        if (e.id === exam.id) {
           if (finalScore >= e.passingScore) passedExams++;
        } else {
           const s = updatedExamResults[e.id];
           if (s !== undefined && s >= e.passingScore) passedExams++;
        }
      }

      if (completedLessons === totalLessons && passedExams === allExams.length) {
        await courseService.updateProgress(progress.id, { 
          status: 'completed',
          completedAt: now 
        });
        onStatusChange('completed');
      }

      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 }
      });
      toast.success('¡Has aprobado el examen!');
    } else {
      const updatedExamResults = {
        ...(progress.examResults || {}),
        [exam.id]: finalScore
      };
      await courseService.updateProgress(progress.id, { 
        examResults: updatedExamResults
      });
    }
  };

  if ((submitted || (progress.status === 'completed' && !submitted)) && !isRetaking) {
    return (
      <div className="max-w-2xl mx-auto py-20 px-8 text-center">
        <div className={cn(
          "h-24 w-24 rounded-full flex items-center justify-center mx-auto mb-8 shadow-xl animate-bounce",
          (submitted ? score >= exam.passingScore : true) ? "bg-green-100 text-green-600" : "bg-rose-100 text-rose-600"
        )}>
          {(submitted ? score >= exam.passingScore : true) ? <Award className="h-12 w-12" /> : <X className="h-12 w-12" />}
        </div>
        <h2 className="text-4xl font-extrabold text-white mb-4 tracking-tight">
          {submitted ? `Tu resultado: ${score}%` : '¡Curso Completado!'}
        </h2>
        <p className="text-slate-400 mb-10 text-lg">
          {progress.status === 'completed' || score >= exam.passingScore 
            ? 'Has demostrado dominio sobre este curso. Puedes ver tu diploma o realizar el examen de nuevo.' 
            : `Necesitas un ${exam.passingScore}% para aprobar. Revisa el contenido y vuelve a intentarlo.`}
        </p>
        
        <div className="flex flex-col gap-4">
          {(progress.status === 'completed' || score >= exam.passingScore) && (
            <div className="bg-white/5 p-8 rounded-3xl border border-dashed border-white/10">
              <Trophy className="h-10 w-10 text-amber-500 mx-auto mb-4" />
              <p className="font-bold text-white mb-4">Certificado Desbloqueado</p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button 
                  onClick={onShowCert}
                  className="bg-brand-red text-white px-8 py-3 rounded-xl font-bold hover:bg-brand-red-hover transition-all flex items-center justify-center gap-2"
                >
                  <Eye className="h-4 w-4" />
                  VER MI DIPLOMA
                </button>
                <button 
                  onClick={() => { setSubmitted(false); setAnswers({}); setIsRetaking(true); }}
                  className="bg-white/5 text-white px-8 py-3 rounded-xl font-bold hover:bg-white/10 transition-all border border-white/5 flex items-center justify-center gap-2"
                >
                  <RotateCcw className="h-4 w-4" />
                  REHACER EXAMEN
                </button>
              </div>
            </div>
          )}

          {submitted && score < exam.passingScore && (
            <button 
              onClick={() => { setSubmitted(false); setAnswers({}); setIsRetaking(true); }}
              className="bg-brand-red text-white px-8 py-3 rounded-xl font-bold hover:bg-brand-red-hover transition-all"
            >
              Reintentar Examen
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-20 px-8">
      <div className="mb-12">
        <h1 className="text-3xl font-extrabold text-white mb-2">{exam.title}</h1>
        <p className="text-slate-400">Completa todas las preguntas para finalizar el curso.</p>
        <div className="mt-6 flex items-center text-sm font-bold text-brand-red bg-brand-red/10 px-4 py-2 rounded-lg w-fit">
          Requisito: {exam.passingScore}% para aprobar
        </div>
      </div>

      <div className="space-y-12">
        {exam.questions.map((q, idx) => (
          <div key={q.id} className="bg-white/5 p-8 rounded-3xl border border-white/5">
            <span className="text-xs font-bold text-brand-red uppercase tracking-widest mb-4 block font-mono">Pregunta {idx + 1}</span>
            <p className="text-xl font-bold text-white mb-8 leading-snug">{q.text}</p>
            <div className="space-y-3">
              {q.options.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => setAnswers({ ...answers, [q.id]: i })}
                  className={cn(
                    "w-full p-4 text-left rounded-2xl border-2 transition-all font-medium",
                    answers[q.id] === i 
                      ? "bg-brand-red border-brand-red text-white shadow-[0_0_15px_rgba(255,0,76,0.3)]" 
                      : "bg-slate-800/40 border-white/5 text-slate-300 hover:border-brand-red/50 hover:text-white"
                  )}
                >
                  <span className="mr-3 opacity-50">{String.fromCharCode(65 + i)})</span>
                  {opt}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-16 pb-12">
        <button
          onClick={handleSubmit}
          className="w-full bg-brand-red text-white py-5 rounded-2xl font-bold text-lg hover:bg-brand-red-hover transition-all shadow-xl shadow-brand-red/20"
        >
          Enviar Examen Final
        </button>
      </div>
    </div>
  );
};

export default CourseView;
