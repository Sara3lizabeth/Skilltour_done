import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Plus, 
  ClipboardCheck, 
  Search, 
  Edit, 
  Trash2, 
  ChevronRight,
  BookOpen,
  Award
} from 'lucide-react';
import { courseService } from '../../services/courseService';
import { Course, Exam } from '../../types';
import { toast } from 'react-hot-toast';
import ConfirmationModal from '../../components/ConfirmationModal';
import { cn } from '../../lib/utils';

interface ExamWithCourse extends Exam {
  courseTitle: string;
}

const AdminExams: React.FC = () => {
  const [exams, setExams] = useState<ExamWithCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; courseId: string; examId: string; examTitle: string }>({
    isOpen: false,
    courseId: '',
    examId: '',
    examTitle: ''
  });
  const navigate = useNavigate();

  const fetchExams = async () => {
    setLoading(true);
    try {
      const courses = await courseService.getAllCourses();
      const allExams: ExamWithCourse[] = [];
      
      for (const course of courses) {
        const courseExams = await courseService.getExams(course.id);
        allExams.push(...courseExams.map(e => ({ ...e, courseTitle: course.title })));
      }
      
      setExams(allExams);
    } catch (error) {
      toast.error('Error al cargar exámenes');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteExam = async () => {
    const { courseId, examId } = deleteModal;
    try {
      await courseService.deleteExam(courseId, examId);
      setExams(prev => prev.filter(e => e.id !== examId));
      toast.success('Examen eliminado correctamente');
    } catch (error) {
      toast.error('Error al eliminar el examen');
    } finally {
      setDeleteModal({ isOpen: false, courseId: '', examId: '', examTitle: '' });
    }
  };

  useEffect(() => {
    fetchExams();
  }, []);

  const filteredExams = exams.filter(e => 
    e.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.courseTitle.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <ClipboardCheck className="h-6 w-6 text-brand-red" />
            <h1 className="text-3xl font-extrabold text-white tracking-tight">Administrador de Evaluaciones</h1>
          </div>
          <p className="text-slate-400">Diseña exámenes rigurosos y gestiona la calidad académica del sistema.</p>
        </div>
        <Link 
          to="/admin/exams/new"
          className="flex items-center space-x-2 bg-brand-red text-white px-8 py-4 rounded-xl font-bold text-sm hover:bg-brand-red-hover shadow-lg transition-all red-glow active:scale-95 uppercase tracking-widest self-start"
        >
          <Plus className="h-4 w-4" />
          <span>Crear Nuevo Examen</span>
        </Link>
      </div>

      <div className="glass-card border-white/5 overflow-hidden shadow-2xl">
        <div className="p-6 border-b border-white/5 bg-slate-900/20">
          <div className="relative max-w-sm">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
            <input 
              type="text" 
              placeholder="Buscar por título o curso..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-11 pr-4 py-3 text-xs rounded-xl border border-white/5 focus:outline-none focus:ring-1 focus:ring-brand-red bg-slate-900/40 text-white placeholder-slate-600 outline-none transition-all"
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-[#0f141e] text-slate-500 text-[10px] font-bold uppercase tracking-[0.2em] font-mono">
              <tr>
                <th className="px-8 py-5">Título de la Evaluación</th>
                <th className="px-8 py-5">Curso Asociado</th>
                <th className="px-8 py-5">Preguntas</th>
                <th className="px-8 py-5">Aprobación</th>
                <th className="px-8 py-5 text-right">Controles</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-8 py-16 text-center text-slate-600 font-mono text-[10px] uppercase tracking-widest font-bold">
                    Sincronizando banco de preguntas...
                  </td>
                </tr>
              ) : filteredExams.length > 0 ? (
                filteredExams.map((exam) => (
                  <tr key={exam.id} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="px-8 py-5">
                      <div className="flex flex-col">
                        <span className="font-bold text-white tracking-tight group-hover:text-brand-red transition-colors">{exam.title}</span>
                        <div className="flex items-center gap-2 mt-1 opacity-40">
                           <Award className="h-3 w-3" />
                           <span className="text-[9px] font-mono uppercase tracking-widest">Examen Certificable</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                       <span className="text-xs font-bold text-slate-400 flex items-center gap-2">
                         <BookOpen className="h-3 w-3 text-brand-red/60" />
                         {exam.courseTitle}
                       </span>
                    </td>
                    <td className="px-8 py-5">
                      <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-[10px] font-mono font-bold text-white/50">
                        {exam.questions?.length || 0} ITEMS
                      </span>
                    </td>
                    <td className="px-8 py-5">
                      <span className="text-xs font-black text-emerald-400 font-mono">
                        {exam.passingScore}%
                      </span>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <button 
                          onClick={() => navigate(`/admin/exams/edit/${exam.courseId}/${exam.id}`)}
                          className="p-3 text-slate-500 hover:text-brand-red bg-white/[0.02] border border-white/5 rounded-xl transition-all active:scale-90"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => setDeleteModal({ isOpen: true, courseId: exam.courseId, examId: exam.id, examTitle: exam.title })}
                          className="p-3 text-slate-500 hover:text-rose-500 bg-white/[0.02] border border-white/5 rounded-xl transition-all active:scale-90 text-rose-500/60"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-8 py-16 text-center text-slate-600 font-mono text-[10px] uppercase tracking-widest font-bold">
                    No se encontraron evaluaciones registradas.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmationModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, courseId: '', examId: '', examTitle: '' })}
        onConfirm={handleDeleteExam}
        title="Eliminar Evaluación"
        message={`¿Estás seguro de que deseas eliminar "${deleteModal.examTitle}"? Esta acción borrará todas las preguntas asociadas de forma irreversible.`}
        confirmText="Eliminar permanentemente"
        variant="danger"
      />
    </div>
  );
};

export default AdminExams;
