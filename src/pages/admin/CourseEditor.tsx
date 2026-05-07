import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { cn } from '../../lib/utils';
import { 
  ArrowLeft, 
  Save, 
  Plus, 
  GripVertical, 
  Trash2, 
  Edit,
  Type, 
  Video, 
  Image as ImageIcon, 
  ChevronDown,
  ChevronUp,
  FileText,
  BookOpen,
  Trophy
} from 'lucide-react';
import { courseService } from '../../services/courseService';
import { db } from '../../lib/firebase';
import { collection, addDoc } from 'firebase/firestore';
import { Course, Module, Lesson } from '../../types';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import ConfirmationModal from '../../components/ConfirmationModal';

const CourseEditor: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [loading, setLoading] = useState(false);
  const [course, setCourse] = useState<Partial<Course>>({
    title: '',
    description: '',
    level: 'beginner',
    category: '',
    thumbnail: '',
    isPublished: false
  });

  const [modules, setModules] = useState<Module[]>([]);
  const [lessons, setLessons] = useState<Record<string, Lesson[]>>({});

  const [editingLesson, setEditingLesson] = useState<{modId: string, lesson: Lesson} | null>(null);
  const [isAddingModule, setIsAddingModule] = useState(false);
  const [newModuleTitle, setNewModuleTitle] = useState('');

  const [addingLessonToMod, setAddingLessonToMod] = useState<string | null>(null);
  const [newLessonTitle, setNewLessonTitle] = useState('');

  const [modalConfig, setModalConfig] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    variant: 'danger' | 'info';
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
    variant: 'danger'
  });

  useEffect(() => {
    if (id) {
      const loadCourse = async () => {
        const data = await courseService.getCourseById(id);
        if (data) {
          setCourse(data);
          const mods = await courseService.getModules(id);
          setModules(mods);
          
          const lessonMap: Record<string, Lesson[]> = {};
          for (const mod of mods) {
            const modLessons = await courseService.getLessons(id, mod.id);
            lessonMap[mod.id] = modLessons;
          }
          setLessons(lessonMap);
        }
      };
      loadCourse();
    }
  }, [id]);

  const handleSaveCourse = async () => {
    if (!user) return;
    setLoading(true);
    try {
      if (id) {
        await courseService.updateCourse(id, course);
        toast.success('Curso actualizado');
      } else {
        const newId = await courseService.createCourse({
          ...course as any,
          instructorId: user.uid,
        });
        navigate(`/admin/courses/edit/${newId}`);
        toast.success('Curso creado');
      }
    } catch (error) {
      toast.error('Error al guardar curso');
    } finally {
      setLoading(false);
    }
  };

  const handleAddModule = async () => {
    if (!id || !newModuleTitle.trim()) return;
    
    try {
      const moduleId = await courseService.addModule(id, {
        courseId: id,
        title: newModuleTitle.trim(),
        order: modules.length
      });
      
      const newMod: Module = {
        id: moduleId,
        courseId: id,
        title: newModuleTitle.trim(),
        order: modules.length
      };
      
      setModules(prev => [...prev, newMod]);
      setLessons(prev => ({ ...prev, [moduleId]: [] }));
      setNewModuleTitle('');
      setIsAddingModule(false);
      toast.success('Módulo añadido');
    } catch (error) {
      toast.error('Error al añadir módulo');
    }
  };

  const handleRenameModule = async (moduleId: string, currentTitle: string) => {
    if (!id) return;
    const newTitle = prompt('Nuevo nombre del módulo:', currentTitle);
    if (!newTitle || newTitle === currentTitle) return;

    try {
      await courseService.updateModule(id, moduleId, { title: newTitle });
      setModules(prev => prev.map(m => m.id === moduleId ? { ...m, title: newTitle } : m));
      toast.success('Módulo renombrado');
    } catch (error) {
      toast.error('Error al renombrar módulo');
    }
  };

  const handleMoveModule = async (moduleId: string, direction: 'up' | 'down') => {
    const index = modules.findIndex(m => m.id === moduleId);
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === modules.length - 1) return;

    const newModules = [...modules];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    [newModules[index], newModules[targetIndex]] = [newModules[targetIndex], newModules[index]];

    // Update orders
    const updatedModules = newModules.map((m, i) => ({ ...m, order: i }));
    setModules(updatedModules);

    try {
      await Promise.all(updatedModules.map(m => courseService.updateModule(id!, m.id, { order: m.order })));
    } catch (error) {
      toast.error('Error al reordenar');
    }
  };

  const handleAddLesson = async (moduleId: string) => {
    if (!id || !newLessonTitle.trim()) return;
    
    try {
      const order = lessons[moduleId]?.length || 0;
      const lessonId = await courseService.addLesson(id, moduleId, {
        courseId: id,
        moduleId,
        title: newLessonTitle.trim(),
        content: '',
        videoUrl: '',
        order
      });
      
      const newLesson: Lesson = {
        id: lessonId,
        courseId: id,
        moduleId,
        title: newLessonTitle.trim(),
        content: '',
        videoUrl: '',
        order
      };

      setLessons(prev => ({
        ...prev,
        [moduleId]: [...(prev[moduleId] || []), newLesson]
      }));
      
      setNewLessonTitle('');
      setAddingLessonToMod(null);
      toast.success('Lección añadida');
    } catch (error) {
      toast.error('Error al añadir lección');
    }
  };

  const handleMoveLesson = async (moduleId: string, lessonId: string, direction: 'up' | 'down') => {
    const modLessons = [...(lessons[moduleId] || [])];
    const index = modLessons.findIndex(l => l.id === lessonId);
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === modLessons.length - 1) return;

    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    [modLessons[index], modLessons[targetIndex]] = [modLessons[targetIndex], modLessons[index]];

    const updatedLessons = modLessons.map((l, i) => ({ ...l, order: i }));
    setLessons(prev => ({ ...prev, [moduleId]: updatedLessons }));

    try {
      await Promise.all(updatedLessons.map(l => courseService.updateLesson(id!, moduleId, l.id, { order: l.order })));
    } catch (error) {
      toast.error('Error al reordenar lecciones');
    }
  };

  const handleUpdateLesson = async () => {
    if (!id || !editingLesson) return;
    try {
      await courseService.updateLesson(id, editingLesson.modId, editingLesson.lesson.id, editingLesson.lesson);
      const modLessons = await courseService.getLessons(id, editingLesson.modId);
      setLessons(prev => ({ ...prev, [editingLesson.modId]: modLessons }));
      setEditingLesson(null);
      toast.success('Lección actualizada');
    } catch (error) {
      toast.error('Error al actualizar lección');
    }
  };

  const handleDeleteModule = (moduleId: string, moduleTitle: string) => {
    setModalConfig({
      isOpen: true,
      title: 'Eliminar Módulo',
      message: `¿Estás seguro de que quieres eliminar el módulo "${moduleTitle}"? Esta acción borrará todas las lecciones asociadas de forma permanente.`,
      variant: 'danger',
      onConfirm: async () => {
        if (!id) return;
        const toastId = toast.loading('Eliminando módulo y lecciones...');
        try {
          setLoading(true);
          const modLessons = lessons[moduleId] || [];
          for (const l of modLessons) {
            await courseService.deleteLesson(id, moduleId, l.id);
          }
          await courseService.deleteModule(id, moduleId);
          setModules(prev => prev.filter(m => m.id !== moduleId));
          setLessons(prev => {
            const next = { ...prev };
            delete next[moduleId];
            return next;
          });
          toast.success('Módulo eliminado', { id: toastId });
        } catch (error) {
          toast.error('Error al eliminar módulo', { id: toastId });
        } finally {
          setLoading(false);
          setModalConfig(prev => ({ ...prev, isOpen: false }));
        }
      }
    });
  };

  const handleDeleteLesson = (moduleId: string, lessonId: string, lessonTitle: string) => {
    setModalConfig({
      isOpen: true,
      title: 'Eliminar Lección',
      message: `¿Estás seguro de que deseas borrar la lección "${lessonTitle}"?`,
      variant: 'danger',
      onConfirm: async () => {
        if (!id) return;
        const toastId = toast.loading('Eliminando lección...');
        try {
          setLoading(true);
          await courseService.deleteLesson(id, moduleId, lessonId);
          setLessons(prev => ({
            ...prev,
            [moduleId]: (prev[moduleId] || []).filter(l => l.id !== lessonId)
          }));
          toast.success('Lección eliminada', { id: toastId });
        } catch (error) {
          toast.error('Error al eliminar lección', { id: toastId });
        } finally {
          setLoading(false);
          setModalConfig(prev => ({ ...prev, isOpen: false }));
        }
      }
    });
  };

  return (
    <div className="max-w-6xl mx-auto pb-20 pt-10">
      <div className="flex items-center justify-between mb-12">
        <div className="flex items-center">
          <button onClick={() => navigate('/admin')} className="p-3 mr-6 text-slate-400 hover:text-white bg-white/5 rounded-xl border border-white/5 transition-all active:scale-90">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-6 h-[1px] bg-brand-red"></span>
              <span className="text-[10px] font-mono font-bold text-brand-red uppercase tracking-widest">Editor Maestro</span>
            </div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">{id ? 'Editar Curso' : 'Configurar Nuevo Curso'}</h1>
          </div>
        </div>
        <button
          onClick={handleSaveCourse}
          disabled={loading}
          className="bg-brand-red text-white px-8 py-3 rounded-xl font-bold flex items-center shadow-lg hover:bg-brand-red-hover transition-all red-glow active:scale-95 text-sm uppercase tracking-widest"
        >
          <Save className="h-4 w-4 mr-3" />
          {loading ? 'MODIFICANDO...' : 'PUBLICAR CAMBIOS'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Course Info */}
        <div className="lg:col-span-2 space-y-8">
          <div className="glass-card p-10 border-white/5 bg-slate-900/20">
            <h3 className="text-xs font-bold mb-8 text-slate-500 uppercase tracking-[0.2em] flex items-center gap-3">
              <Type className="h-4 w-4 text-brand-red" />
              Metadatos del Curso
            </h3>
            <div className="space-y-6">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 font-mono">Nombre del Programa</label>
                <input
                  type="text"
                  className="w-full px-5 py-4 rounded-xl border border-white/5 focus:ring-2 focus:ring-brand-red/50 bg-slate-900/40 text-white placeholder-slate-600 outline-none transition-all shadow-inner"
                  value={course.title}
                  onChange={(e) => setCourse({ ...course, title: e.target.value })}
                  placeholder="Ej: Ingenería del Software con IA"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 font-mono">Sinopsis Ejecutiva</label>
                <textarea
                  className="w-full px-5 py-4 rounded-xl border border-white/5 focus:ring-2 focus:ring-brand-red/50 bg-slate-900/40 text-white placeholder-slate-600 outline-none transition-all h-32 resize-none shadow-inner"
                  value={course.description}
                  onChange={(e) => setCourse({ ...course, description: e.target.value })}
                  placeholder="Describe los objetivos clave de aprendizaje..."
                ></textarea>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 font-mono">Vertical / Categoría</label>
                  <input
                    type="text"
                    className="w-full px-5 py-4 rounded-xl border border-white/5 focus:ring-2 focus:ring-brand-red/50 bg-slate-900/40 text-white placeholder-slate-600 outline-none transition-all shadow-inner"
                    value={course.category}
                    onChange={(e) => setCourse({ ...course, category: e.target.value })}
                    placeholder="Ej: Desarrollo Web"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 font-mono">Nivel de Dificultad</label>
                  <select
                    className="w-full px-5 py-4 rounded-xl border border-white/5 focus:ring-2 focus:ring-brand-red/50 bg-slate-900/40 text-white outline-none transition-all shadow-inner appearance-none cursor-pointer"
                    value={course.level}
                    onChange={(e) => setCourse({ ...course, level: e.target.value as any })}
                  >
                    <option value="beginner">Principiante (Nivel 1)</option>
                    <option value="intermediate">Intermedio (Nivel 5)</option>
                    <option value="expert">Experto (Nivel 10)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Curriculum */}
          {id && (
            <>
              <div className="glass-card p-10 border-white/5 bg-slate-900/20">
              <div className="flex items-center justify-between mb-10">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-[0.2em] flex items-center gap-3">
                  <BookOpen className="h-4 w-4 text-brand-red" />
                  Estructura Académica
                </h3>
                {isAddingModule ? (
                  <div className="flex gap-2">
                    <input 
                      type="text"
                      className="px-3 py-2 bg-slate-900 border border-white/10 rounded-lg text-xs outline-none focus:ring-1 focus:ring-brand-red"
                      placeholder="Título del módulo"
                      value={newModuleTitle}
                      onChange={(e) => setNewModuleTitle(e.target.value)}
                      autoFocus
                      onKeyDown={(e) => e.key === 'Enter' && handleAddModule()}
                    />
                    <button 
                      onClick={handleAddModule}
                      className="bg-brand-red text-white px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest"
                    >
                      Añadir
                    </button>
                    <button 
                      onClick={() => setIsAddingModule(false)}
                      className="text-slate-400 px-4 py-2 hover:text-white text-[10px] font-bold uppercase tracking-widest"
                    >
                      Cancelar
                    </button>
                  </div>
                ) : (
                  <button 
                    onClick={() => setIsAddingModule(true)}
                    className="text-[10px] font-bold text-brand-red hover:text-white flex items-center uppercase tracking-widest transition-colors bg-brand-red/10 px-4 py-2 rounded-lg border border-brand-red/20"
                  >
                    <Plus className="h-3.5 w-3.5 mr-2" />
                    Nuevo Módulo
                  </button>
                )}
              </div>

              <div className="space-y-8">
                {modules.map((mod, index) => (
                  <div key={mod.id} className="border border-white/5 rounded-2xl overflow-hidden bg-slate-950/20 shadow-xl">
                    <div className="bg-white/5 px-6 py-4 flex items-center justify-between border-b border-white/5">
                      <div className="flex items-center">
                        <div className="flex flex-col mr-2">
                          <button 
                            disabled={index === 0}
                            onClick={() => handleMoveModule(mod.id, 'up')}
                            className="p-1 text-slate-600 hover:text-white disabled:opacity-0 transition-colors"
                          >
                            <ChevronUp className="h-3 w-3" />
                          </button>
                          <button 
                            disabled={index === modules.length - 1}
                            onClick={() => handleMoveModule(mod.id, 'down')}
                            className="p-1 text-slate-600 hover:text-white disabled:opacity-0 transition-colors"
                          >
                            <ChevronDown className="h-3 w-3" />
                          </button>
                        </div>
                        <button 
                          onClick={() => handleRenameModule(mod.id, mod.title)}
                          className="font-bold text-white tracking-tight hover:text-brand-red transition-colors"
                        >
                          {mod.title}
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => setAddingLessonToMod(mod.id)}
                          className="text-[10px] font-bold bg-white/5 text-slate-400 border border-white/5 px-4 py-1.5 rounded-lg hover:text-white hover:bg-white/10 transition-all uppercase tracking-widest"
                        >
                          + Lección
                        </button>
                        <button 
                          type="button"
                          onClick={() => handleDeleteModule(mod.id, mod.title)}
                          className="p-1.5 text-slate-500 hover:text-rose-500 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    <div className="p-6 space-y-3">
                      {addingLessonToMod === mod.id && (
                        <div className="flex gap-2 p-4 bg-white/5 rounded-xl border border-white/10 mb-2">
                          <input 
                            type="text"
                            className="flex-1 bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-brand-red"
                            placeholder="Nombre de la lección"
                            value={newLessonTitle}
                            onChange={(e) => setNewLessonTitle(e.target.value)}
                            autoFocus
                            onKeyDown={(e) => e.key === 'Enter' && handleAddLesson(mod.id)}
                          />
                          <button 
                            onClick={() => handleAddLesson(mod.id)}
                            className="bg-brand-red text-white px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest"
                          >
                            OK
                          </button>
                          <button 
                            onClick={() => setAddingLessonToMod(null)}
                            className="text-slate-400 px-4 py-2 hover:text-white text-[10px] font-bold uppercase tracking-widest"
                          >
                            X
                          </button>
                        </div>
                      )}
                      
                      {lessons[mod.id]?.map((lesson, lIndex) => (
                        <div key={lesson.id} className="flex items-center justify-between p-4 bg-white/[0.02] border border-white/[0.05] rounded-xl hover:border-brand-red/30 transition-all group">
                          <div className="flex items-center overflow-hidden">
                            <div className="flex flex-col mr-3 shrink-0">
                               <button 
                                 disabled={lIndex === 0}
                                 onClick={() => handleMoveLesson(mod.id, lesson.id, 'up')}
                                 className="text-slate-700 hover:text-slate-400 disabled:opacity-0"
                               >
                                 <ChevronUp className="h-3 w-3" />
                               </button>
                               <button 
                                 disabled={lIndex === (lessons[mod.id]?.length || 0) - 1}
                                 onClick={() => handleMoveLesson(mod.id, lesson.id, 'down')}
                                 className="text-slate-700 hover:text-slate-400 disabled:opacity-0"
                               >
                                 <ChevronDown className="h-3 w-3" />
                               </button>
                            </div>
                            <FileText className="h-4 w-4 text-brand-red mr-3 shrink-0 opacity-60" />
                            <span className="text-xs font-medium text-slate-300 truncate">{lesson.title}</span>
                          </div>
                          <div className="flex items-center space-x-2 shrink-0">
                            <button 
                              onClick={() => setEditingLesson({ modId: mod.id, lesson })}
                              className="p-2.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-xl transition-colors border border-white/5"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button 
                              type="button"
                              onClick={() => handleDeleteLesson(mod.id, lesson.id, lesson.title)}
                              className="p-2.5 text-slate-500 hover:text-rose-500 hover:bg-rose-500/10 rounded-xl transition-colors border border-white/5"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                      {(!lessons[mod.id] || lessons[mod.id].length === 0) && (
                        <div className="text-center py-6 text-[10px] font-mono text-slate-600 uppercase tracking-widest italic font-bold">
                          Fase sin contenido cargado
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            </>
          )}
        </div>

        {/* Sidebar Settings */}
        <div className="space-y-8">
          <div className="glass-card p-8 border-white/5 bg-slate-900/20">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 mb-8 font-mono border-b border-white/5 pb-4">Control de Acceso</h3>
            <div className="space-y-8">
              <div className="flex items-center justify-between bg-white/[0.02] p-4 rounded-xl border border-white/5">
                <div className="flex flex-col">
                   <span className="text-xs font-bold text-white tracking-tight">Privacidad</span>
                   <span className="text-[9px] text-slate-500 uppercase mt-0.5">Visibilidad pública</span>
                </div>
                <button
                  onClick={() => setCourse({ ...course, isPublished: !course.isPublished })}
                  className={cn(
                    "relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ring-offset-slate-950 focus:ring-2 focus:ring-brand-red ring-offset-2",
                    course.isPublished ? "bg-brand-red" : "bg-slate-800"
                  )}
                >
                  <span className={cn(
                    "inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-300 shadow-xl",
                    course.isPublished ? "translate-x-6" : "translate-x-1"
                  )} />
                </button>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4 font-mono">Activo Visual (Poster)</label>
                <div className="aspect-video bg-slate-950/40 rounded-2xl overflow-hidden mb-6 border border-white/5 relative group shadow-2xl">
                  {course.thumbnail ? (
                    <img src={course.thumbnail} className="h-full w-full object-cover transform scale-105" alt="" />
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-slate-700">
                      <ImageIcon className="h-8 w-8 mb-3 opacity-20" />
                      <span className="text-[10px] font-bold uppercase tracking-widest">Sin Activo</span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-60"></div>
                </div>
                <div className="relative">
                   <ImageIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500" />
                   <input
                     type="text"
                     placeholder="URL de imagen (Unsplash/S3)"
                     className="w-full pl-11 pr-4 py-3 text-xs rounded-xl border border-white/5 focus:ring-1 focus:ring-brand-red bg-slate-900/40 text-white outline-none placeholder-slate-600 transition-all font-mono"
                     value={course.thumbnail}
                     onChange={(e) => setCourse({ ...course, thumbnail: e.target.value })}
                   />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lesson Editor Modal */}
      {editingLesson && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-card w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col border-white/10 shadow-2xl">
            <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/5">
              <h2 className="text-xl font-bold text-white uppercase tracking-tight flex items-center gap-3">
                <Edit className="h-5 w-5 text-brand-red" />
                Editar Contenido: {editingLesson.lesson.title}
              </h2>
              <button 
                onClick={() => setEditingLesson(null)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                Cerrar
              </button>
            </div>
            <div className="p-8 overflow-y-auto space-y-6 flex-1">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 font-mono">Título de la Lección</label>
                <input
                  type="text"
                  className="w-full px-5 py-4 rounded-xl border border-white/5 focus:ring-2 focus:ring-brand-red/50 bg-slate-900/40 text-white placeholder-slate-600 outline-none transition-all shadow-inner"
                  value={editingLesson.lesson.title}
                  onChange={(e) => setEditingLesson({
                    ...editingLesson,
                    lesson: { ...editingLesson.lesson, title: e.target.value }
                  })}
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 font-mono">Enlace de Video (YouTube/Vimeo)</label>
                <input
                  type="text"
                  className="w-full px-5 py-4 rounded-xl border border-white/5 focus:ring-2 focus:ring-brand-red/50 bg-slate-900/40 text-white placeholder-slate-600 outline-none transition-all shadow-inner font-mono"
                  value={editingLesson.lesson.videoUrl || ''}
                  onChange={(e) => setEditingLesson({
                    ...editingLesson,
                    lesson: { ...editingLesson.lesson, videoUrl: e.target.value }
                  })}
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 font-mono">Material Didáctico (Texto/Markdown)</label>
                <textarea
                  className="w-full px-5 py-4 rounded-xl border border-white/5 focus:ring-2 focus:ring-brand-red/50 bg-slate-900/40 text-white placeholder-slate-600 outline-none transition-all h-64 resize-none shadow-inner font-mono text-sm leading-relaxed"
                  value={editingLesson.lesson.content || ''}
                  onChange={(e) => setEditingLesson({
                    ...editingLesson,
                    lesson: { ...editingLesson.lesson, content: e.target.value }
                  })}
                  placeholder="Instrucciones, lecturas o contenido profundo..."
                ></textarea>
              </div>
            </div>
            <div className="p-6 border-t border-white/5 bg-slate-950/40 flex justify-end gap-4">
              <button
                onClick={() => setEditingLesson(null)}
                className="px-6 py-2.5 rounded-xl font-bold text-slate-400 hover:text-white transition-all text-xs uppercase tracking-widest"
              >
                Cancelar
              </button>
              <button
                onClick={handleUpdateLesson}
                className="bg-brand-red text-white px-8 py-2.5 rounded-xl font-bold shadow-lg hover:bg-brand-red-hover transition-all text-xs uppercase tracking-widest"
              >
                Guardar Lección
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmationModal
        isOpen={modalConfig.isOpen}
        onClose={() => setModalConfig(prev => ({ ...prev, isOpen: false }))}
        onConfirm={modalConfig.onConfirm}
        title={modalConfig.title}
        message={modalConfig.message}
        variant={modalConfig.variant}
        confirmText="Confirmar"
        cancelText="Descartar"
      />
    </div>
  );
};

export default CourseEditor;
