import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy,
  addDoc,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Course, Module, Lesson, Exam, Progress } from '../types';

export const courseService = {
  // Courses
  async getCourses() {
    const querySnapshot = await getDocs(query(collection(db, 'courses'), where('isPublished', '==', true)));
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Course));
  },

  async getAllCourses() {
    const querySnapshot = await getDocs(collection(db, 'courses'));
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Course));
  },

  async getCourseById(id: string) {
    const docSnap = await getDoc(doc(db, 'courses', id));
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as Course;
    }
    return null;
  },

  async createCourse(course: Omit<Course, 'id' | 'createdAt' | 'updatedAt'>) {
    const docRef = await addDoc(collection(db, 'courses'), {
      ...course,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    return docRef.id;
  },

  async updateCourse(id: string, data: Partial<Course>) {
    await updateDoc(doc(db, 'courses', id), {
      ...data,
      updatedAt: new Date().toISOString(),
    });
  },

  async deleteCourse(id: string) {
    await deleteDoc(doc(db, 'courses', id));
  },

  // Modules
  async getModules(courseId: string) {
    const q = query(collection(db, `courses/${courseId}/modules`), orderBy('order', 'asc'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Module));
  },

  async addModule(courseId: string, module: Omit<Module, 'id'>) {
    const docRef = await addDoc(collection(db, `courses/${courseId}/modules`), module);
    return docRef.id;
  },

  async updateModule(courseId: string, moduleId: string, data: Partial<Module>) {
    await updateDoc(doc(db, `courses/${courseId}/modules`, moduleId), data);
  },

  // Lessons
  async getLessons(courseId: string, moduleId: string) {
    const q = query(collection(db, `courses/${courseId}/modules/${moduleId}/lessons`), orderBy('order', 'asc'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Lesson));
  },

  async addLesson(courseId: string, moduleId: string, lesson: Omit<Lesson, 'id'>) {
    const docRef = await addDoc(collection(db, `courses/${courseId}/modules/${moduleId}/lessons`), lesson);
    return docRef.id;
  },

  async updateLesson(courseId: string, moduleId: string, lessonId: string, data: Partial<Lesson>) {
    await updateDoc(doc(db, `courses/${courseId}/modules/${moduleId}/lessons`, lessonId), data);
  },

  async deleteModule(courseId: string, moduleId: string) {
    await deleteDoc(doc(db, `courses/${courseId}/modules`, moduleId));
  },

  async deleteLesson(courseId: string, moduleId: string, lessonId: string) {
    await deleteDoc(doc(db, `courses/${courseId}/modules/${moduleId}/lessons`, lessonId));
  },

  // Progress
  async getProgress(userId: string, courseId: string) {
    const q = query(collection(db, 'progress'), where('userId', '==', userId), where('courseId', '==', courseId));
    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
      return { id: querySnapshot.docs[0].id, ...querySnapshot.docs[0].data() } as Progress;
    }
    return null;
  },

  async enrollUser(userId: string, courseId: string) {
    const existing = await this.getProgress(userId, courseId);
    if (existing) return existing.id;

    const newProgress: Omit<Progress, 'id'> = {
      userId,
      courseId,
      completedLessons: [],
      status: 'enrolled',
      enrolledAt: new Date().toISOString(),
      lastAccessedAt: new Date().toISOString(),
    };
    const docRef = await addDoc(collection(db, 'progress'), newProgress);
    return docRef.id;
  },

  async updateProgress(progressId: string, data: Partial<Progress>) {
    await updateDoc(doc(db, 'progress', progressId), {
      ...data,
      lastAccessedAt: new Date().toISOString(),
    });
  },

  async getExams(courseId: string) {
    const querySnapshot = await getDocs(collection(db, `courses/${courseId}/exams`));
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Exam));
  },

  async addExam(courseId: string, exam: Omit<Exam, 'id'>) {
    const docRef = await addDoc(collection(db, `courses/${courseId}/exams`), exam);
    return docRef.id;
  },

  async updateExam(courseId: string, examId: string, data: Partial<Exam>) {
    await updateDoc(doc(db, `courses/${courseId}/exams`, examId), data);
  },

  async deleteExam(courseId: string, examId: string) {
    await deleteDoc(doc(db, `courses/${courseId}/exams`, examId));
  },

  async getProgressById(progressId: string) {
    const docRef = doc(db, 'progress', progressId);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;
    return { id: docSnap.id, ...docSnap.data() } as Progress;
  },

  async calculateCourseProgress(progress: Progress, courseId: string) {
    try {
      // 1. Get all lessons
      const modules = await this.getModules(courseId);
      let totalLessons = 0;
      for (const mod of modules) {
        const lessons = await this.getLessons(courseId, mod.id);
        totalLessons += lessons.length;
      }

      // 2. Get all exams
      const exams = await this.getExams(courseId);
      const totalExams = exams.length;

      // TODO: Future projects could be added here
      
      const totalItems = totalLessons + totalExams;
      if (totalItems === 0) return 0;

      // 3. Count completed lessons that actually exist in the course
      const courseLessonsIds = new Set<string>();
      for (const mod of modules) {
        const lessons = await this.getLessons(courseId, mod.id);
        lessons.forEach(l => courseLessonsIds.add(l.id));
      }

      const validCompletedLessonsCount = progress.completedLessons.filter(id => courseLessonsIds.has(id)).length;

      // 4. Count passed exams
      let passedExamsCount = 0;
      if (progress.examResults) {
        for (const exam of exams) {
          const score = progress.examResults[exam.id];
          if (score !== undefined && score >= exam.passingScore) {
            passedExamsCount++;
          }
        }
      }

      const completedItems = validCompletedLessonsCount + passedExamsCount;
      const percentage = Math.min(Math.round((completedItems / totalItems) * 100), 100);

      return percentage;
    } catch (e) {
      console.error('Error calculating progress:', e);
      return 0;
    }
  },

  async getUserEnrolledCourses(userId: string) {
    const q = query(collection(db, 'progress'), where('userId', '==', userId));
    const progressSnapshot = await getDocs(q);
    const progressDocs = progressSnapshot.docs.map(d => ({ id: d.id, ...d.data() } as Progress));
    
    const enrolledCourses = [];
    for (const prog of progressDocs) {
      const courseDoc = await getDoc(doc(db, 'courses', prog.courseId));
      if (courseDoc.exists()) {
        enrolledCourses.push({
          ...(courseDoc.data() as Course),
          id: courseDoc.id,
          progress: prog
        });
      }
    }
    return enrolledCourses;
  },

  async migrateCourseThumbnails() {
    const courses = await this.getAllCourses();
    const genericThumbnail = "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&q=80";
    
    for (const course of courses) {
      if (course.thumbnail === genericThumbnail) {
        let newThumbnail = genericThumbnail;
        const title = course.title;
        
        if (title.includes("Secretaria")) {
          newThumbnail = "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=800&q=80";
        } else if (title.includes("Estilista") || title.includes("Cejas")) {
          newThumbnail = "https://images.unsplash.com/photo-1596704017254-9b121063f9a5?w=800&q=80";
        } else if (title.includes("Cajero")) {
          newThumbnail = "https://images.unsplash.com/photo-1556742044-3c52d6e88c62?w=800&q=80";
        } else if (title.includes("Uñas")) {
          newThumbnail = "https://images.unsplash.com/photo-1632345031435-07279326079d?w=800&q=80";
        } else if (title.includes("Farmacia")) {
          newThumbnail = "https://images.unsplash.com/photo-1586015555751-63bb77f4322a?w=800&q=80";
        } else if (title.includes("Enfermeria")) {
          newThumbnail = "https://images.unsplash.com/photo-1576091160550-217359f51f8c?w=800&q=80";
        } else if (title.includes("Maquillaje") || title.includes("Facial")) {
          newThumbnail = "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&q=80";
        } else if (title.includes("Barberia")) {
          newThumbnail = "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=800&q=80";
        }
        
        if (newThumbnail !== genericThumbnail) {
          await this.updateCourse(course.id, { thumbnail: newThumbnail });
        }
      }
    }
  },

  async redistributeLessonsToModules(courseId: string) {
    try {
      const modules = await this.getModules(courseId);
      if (modules.length >= 2) return false; // Already has at least 2 modules

      // Get all lessons 
      let allLessons: Lesson[] = [];
      const mods = await this.getModules(courseId);
      for (const mod of mods) {
        const modLessons = await this.getLessons(courseId, mod.id);
        allLessons = [...allLessons, ...modLessons];
      }

      if (allLessons.length < 2) return false; // Not enough lessons to split meaningfully

      // 1. Create a new module if we only have 1 (or zero)
      let module1Id = mods[0]?.id;
      if (!module1Id) {
        module1Id = await this.addModule(courseId, { courseId, title: "Modulo I: Fundamentos Críticos", order: 0 } as any);
      } else {
        // Rename first module to be consistent
        await updateDoc(doc(db, `courses/${courseId}/modules`, module1Id), { title: "Modulo I: Fundamentos Críticos" });
      }

      const module2Id = await this.addModule(courseId, { courseId, title: "Modulo II: Implementación y Maestría", order: 1 } as any);

      // 2. Split lessons 50/50
      const splitPoint = Math.ceil(allLessons.length / 2);
      const mod1Lessons = allLessons.slice(0, splitPoint);
      const mod2Lessons = allLessons.slice(splitPoint);

      // 3. Update all lessons to their new modules and order
      for (let i = 0; i < mod1Lessons.length; i++) {
        await updateDoc(doc(db, `courses/${courseId}/lessons`, mod1Lessons[i].id), { 
          moduleId: module1Id,
          order: i 
        });
      }

      for (let i = 0; i < mod2Lessons.length; i++) {
        await updateDoc(doc(db, `courses/${courseId}/lessons`, mod2Lessons[i].id), { 
          moduleId: module2Id,
          order: i 
        });
      }

      return true;
    } catch (e) {
      console.error(e);
      throw e;
    }
  }
};
