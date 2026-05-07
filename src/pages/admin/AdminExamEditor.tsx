import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Plus, 
  Trash2, 
  ChevronLeft, 
  Save, 
  Settings, 
  HelpCircle, 
  AlertCircle,
  GripVertical,
  CheckCircle2,
  XCircle,
  ClipboardList
} from 'lucide-react';
import { courseService } from '../../services/courseService';
import { Course, Exam, Question } from '../../types';
import { toast } from 'react-hot-toast';
import { cn } from '../../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

const AdminExamEditor: React.FC = () => {
  const { courseId: routeCourseId, examId } = useParams<{ courseId: string; examId: string }>();
  const navigate = useNavigate();
  const isEditing = !!examId;

  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [courses, setCourses] = useState<Course[]>([]);
  
  const [formData, setFormData] = useState<Omit<Exam, 'id'>>({
    courseId: routeCourseId || '',
    title: '',
    questions: [
      { id: '1', text: '', options: ['', '', '', ''], correctAnswer: 0 }
    ],
    passingScore: 80
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const allCourses = await courseService.getAllCourses();
        setCourses(allCourses);

        if (isEditing && routeCourseId && examId) {
          const exams = await courseService.getExams(routeCourseId);
          const currentExam = exams.find(e => e.id === examId);
          if (currentExam) {
            setFormData({
              courseId: currentExam.courseId,
              title: currentExam.title,
              questions: currentExam.questions,
              passingScore: currentExam.passingScore
            });
          }
        }
      } catch (error) {
        toast.error('Error al cargar datos del editor');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [isEditing, routeCourseId, examId]);

  const handleAddQuestion = () => {
    setFormData(prev => ({
      ...prev,
      questions: [
        ...prev.questions,
        { id: Math.random().toString(36).substr(2, 9), text: '', options: ['', '', '', ''], correctAnswer: 0 }
      ]
    }));
  };

  const handleRemoveQuestion = (idx: number) => {
    if (formData.questions.length <= 1) {
      toast.error('El examen debe tener al menos una pregunta');
      return;
    }
    const newQuestions = [...formData.questions];
    newQuestions.splice(idx, 1);
    setFormData(prev => ({ ...prev, questions: newQuestions }));
  };

  const handleQuestionChange = (idx: number, field: keyof Question, value: any) => {
    const newQuestions = [...formData.questions];
    newQuestions[idx] = { ...newQuestions[idx], [field]: value };
    setFormData(prev => ({ ...prev, questions: newQuestions }));
  };

  const handleOptionChange = (qIdx: number, oIdx: number, value: string) => {
    const newQuestions = [...formData.questions];
    const newOptions = [...newQuestions[qIdx].options];
    newOptions[oIdx] = value;
    newQuestions[qIdx] = { ...newQuestions[qIdx], options: newOptions };
    setFormData(prev => ({ ...prev, questions: newQuestions }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic validation
    if (!formData.courseId) return toast.error('Debe seleccionar un curso');
    if (!formData.title) return toast.error('El título es obligatorio');
    
    const invalidQuestions = formData.questions.filter(q => !q.text || q.options.some(o => !o));
    if (invalidQuestions.length > 0) {
       return toast.error('Complete todas las preguntas y opciones');
    }

    setSaving(true);
    const toastId = toast.loading(isEditing ? 'Actualizando evaluación...' : 'Creando evaluación...');
    
    try {
      if (isEditing && routeCourseId && examId) {
        await courseService.updateExam(routeCourseId, examId, formData);
        toast.success('Examen actualizado con éxito', { id: toastId });
      } else {
        await courseService.addExam(formData.courseId, formData);
        toast.success('Examen creado con éxito', { id: toastId });
      }
      navigate('/admin/exams');
    } catch (error) {
      toast.error('Error al guardar el examen', { id: toastId });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[50vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-red"></div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto pb-32">
      <header className="flex items-center justify-between mb-12">
        <div className="flex items-center gap-6">
          <button 
            onClick={() => navigate('/admin/exams')}
            className="p-3 bg-white/5 border border-white/10 rounded-2xl text-slate-400 hover:text-white transition-all active:scale-90"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <ClipboardList className="h-5 w-5 text-brand-red" />
              <h1 className="text-3xl font-black text-white tracking-tight">
                {isEditing ? 'Editor de Evaluación' : 'Nueva Evaluación Técnica'}
              </h1>
            </div>
            <p className="text-slate-500 font-medium">Configura los estándares de aprobación para tus estudiantes.</p>
          </div>
        </div>
        
        <button 
          onClick={handleSubmit}
          disabled={saving}
          className="bg-brand-red text-white px-8 py-4 rounded-xl font-bold flex items-center gap-3 hover:bg-brand-red-hover transition-all red-glow active:scale-95 disabled:opacity-50 uppercase tracking-widest text-xs"
        >
          {saving ? (
            <div className="h-4 w-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
          ) : (
            <Save className="h-4 w-4" />
          )}
          <span>{isEditing ? 'Actualizar Examen' : 'Guardar Examen'}</span>
        </button>
      </header>

      <form onSubmit={handleSubmit} className="space-y-12">
        {/* Settings Card */}
        <div className="glass-card p-10 border-white/5 bg-slate-900/20 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-[0.03] -translate-y-4 translate-x-4">
             <Settings className="h-40 w-40" />
          </div>
          
          <div className="flex items-center gap-3 mb-10 pb-4 border-b border-white/5">
             <Settings className="h-4 w-4 text-brand-red" />
             <h2 className="text-xs font-black text-white uppercase tracking-[0.3em]">Configuración Base</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Título del Examen</label>
              <input 
                type="text"
                required
                placeholder="Ej: Evaluación Final de Redacción"
                className="w-full bg-slate-900/60 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-brand-red/50 transition-all font-bold placeholder:text-slate-700"
                value={formData.title}
                onChange={e => setFormData({ ...formData, title: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Curso Vinculado</label>
              <select 
                required
                className="w-full bg-slate-900/60 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-brand-red/50 transition-all font-bold appearance-none cursor-pointer"
                value={formData.courseId}
                onChange={e => setFormData({ ...formData, courseId: e.target.value })}
                disabled={isEditing}
              >
                <option value="">Seleccionar curso...</option>
                {courses.map(c => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 flex items-center justify-between">
                Puntaje de Aprobación
                <span className="text-brand-red font-mono">{formData.passingScore}%</span>
              </label>
              <input 
                type="range"
                min="0"
                max="100"
                step="5"
                className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-brand-red"
                value={formData.passingScore}
                onChange={e => setFormData({ ...formData, passingScore: parseInt(e.target.value) })}
              />
              <div className="flex justify-between text-[8px] font-mono text-slate-600 uppercase tracking-widest">
                <span>Relajado</span>
                <span>Estándar Academy (80%)</span>
                <span>Elite</span>
              </div>
            </div>
          </div>
        </div>

        {/* Questions Manager */}
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-3">
              <HelpCircle className="h-5 w-5 text-brand-red" />
              Banco de Preguntas ({formData.questions.length})
            </h2>
            <button 
              type="button"
              onClick={handleAddQuestion}
              className="flex items-center gap-2 bg-white/5 text-brand-red px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-brand-red/10 border border-brand-red/20 transition-all active:scale-95"
            >
              <Plus className="h-4 w-4" />
              Agregar Item
            </button>
          </div>

          <AnimatePresence mode="popLayout">
            <div className="space-y-6">
              {formData.questions.map((q, qIdx) => (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  key={q.id}
                  className="glass-card border-white/5 bg-[#0d1017]/80 group/card overflow-hidden"
                >
                  <div className="flex h-full">
                    {/* Reorder Handle area */}
                    <div className="w-12 bg-white/[0.02] flex items-center justify-center border-r border-white/5 cursor-grab group-hover/card:bg-brand-red/5 transition-colors">
                      <GripVertical className="h-4 w-4 text-white/10 group-hover/card:text-brand-red/40" />
                    </div>
                    
                    <div className="flex-grow p-10">
                      <div className="flex items-start justify-between mb-8">
                        <div className="flex items-center gap-4">
                           <span className="w-8 h-8 rounded-lg bg-brand-red/10 border border-brand-red/20 flex items-center justify-center text-brand-red font-mono font-black text-xs">
                             {qIdx + 1}
                           </span>
                           <h3 className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em]">Pregunta Técnica</h3>
                        </div>
                        <button 
                          type="button"
                          onClick={() => handleRemoveQuestion(qIdx)}
                          className="p-2 text-slate-600 hover:text-rose-500 hover:bg-rose-500/10 rounded-lg transition-all active:scale-75"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="space-y-10">
                        <div>
                          <textarea 
                            placeholder="Escriba aquí el enunciado de la pregunta..."
                            className="w-full bg-transparent border-none p-0 text-xl font-bold text-white placeholder:text-slate-800 focus:ring-0 resize-none min-h-[60px]"
                            value={q.text}
                            onChange={e => handleQuestionChange(qIdx, 'text', e.target.value)}
                          />
                          <div className="h-px w-full bg-gradient-to-r from-brand-red/30 to-transparent mt-2"></div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {q.options.map((opt, oIdx) => (
                            <div 
                              key={oIdx}
                              className={cn(
                                "relative p-4 rounded-2xl border-2 transition-all flex items-center gap-4",
                                q.correctAnswer === oIdx 
                                  ? "bg-emerald-500/5 border-emerald-500/20" 
                                  : "bg-slate-900/40 border-white/5 hover:border-white/10"
                              )}
                            >
                              <button
                                type="button"
                                onClick={() => handleQuestionChange(qIdx, 'correctAnswer', oIdx)}
                                className={cn(
                                  "w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-all",
                                  q.correctAnswer === oIdx 
                                    ? "bg-emerald-500 border-emerald-500 text-white scale-110 shadow-[0_0_15px_rgba(16,185,129,0.4)]" 
                                    : "border-white/20 hover:border-emerald-500/50"
                                )}
                              >
                                {q.correctAnswer === oIdx && <CheckCircle2 className="h-3.5 w-3.5" />}
                              </button>

                              <input 
                                type="text"
                                placeholder={`Opción ${String.fromCharCode(65 + oIdx)}`}
                                className="bg-transparent border-none p-0 text-sm font-bold text-white/80 placeholder:text-white/10 focus:ring-0 w-full"
                                value={opt}
                                onChange={e => handleOptionChange(qIdx, oIdx, e.target.value)}
                              />

                              {q.correctAnswer === oIdx && (
                                <div className="absolute top-2 right-4 text-[7px] font-black font-mono text-emerald-500 uppercase tracking-widest">Correcta</div>
                              )}
                            </div>
                          ))}
                        </div>
                        
                        <div className="flex items-center gap-3 text-[10px] text-slate-600 font-medium">
                           <AlertCircle className="h-3.5 w-3.5 text-amber-500/50" />
                           Asegúrate de marcar la respuesta correcta antes de guardar.
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </AnimatePresence>

          <button 
            type="button"
            onClick={handleAddQuestion}
            className="w-full py-10 border-2 border-dashed border-white/5 rounded-[2.5rem] flex flex-col items-center justify-center gap-4 text-slate-500 hover:text-brand-red hover:bg-brand-red/5 hover:border-brand-red/20 transition-all group"
          >
            <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Plus className="h-6 w-6" />
            </div>
            <span className="text-xs font-black uppercase tracking-[0.3em]">Nueva Pregunta del Item</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminExamEditor;
