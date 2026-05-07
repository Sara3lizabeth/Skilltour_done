import { courseService } from './courseService';
import { aiService } from './aiService';
import { db } from '../lib/firebase';
import { collection, addDoc, getDocs, limit, query } from 'firebase/firestore';

const COURSES_TO_GENERATE = [
  "Secretaria Recepcionista y Servicio al Cliente - Parte 1",
  "Secretaria Recepcionista y Servicio al Cliente - Parte 2",
  "Estilista de Belleza - Parte 1",
  "Estilista de Belleza - Parte 2",
  "Cajero Bancario Computarizado - Parte 1",
  "Cajero Bancario Computarizado - Parte 2",
  "Uñas Acrílicas - Parte 1",
  "Uñas Acrílicas - Parte 2"
];

const LESSON_TITLES = [
  "Fundamentos y Protocolos de Operación",
  "Técnicas Avanzadas y Aplicación Práctica",
  "Estrategias de Optimización y Resolución",
  "Especialización Selectiva y Caso Real",
  "Gestión Crítica y Calidad Total",
  "Maestría Final y Salida Laboral"
];

export const seederService = {
  async needsSeeding(): Promise<boolean> {
    const q = query(collection(db, "courses"), limit(1));
    const snap = await getDocs(q);
    return snap.empty;
  },

  async seedCourse(courseTitle: string, onProgress?: (msg: string) => void) {
    const log = (msg: string) => onProgress?.(msg);
    
    try {
      log(`${courseTitle}: Creando infraestructura...`);
      
      let thumbnail = "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&q=80";
      
      if (courseTitle.includes("Secretaria")) {
        thumbnail = "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=800&q=80";
      } else if (courseTitle.includes("Estilista") || courseTitle.includes("Cejas")) {
        thumbnail = "https://images.unsplash.com/photo-1596704017254-9b121063f9a5?w=800&q=80";
      } else if (courseTitle.includes("Cajero")) {
        thumbnail = "https://images.unsplash.com/photo-1556742044-3c52d6e88c62?w=800&q=80";
      } else if (courseTitle.includes("Uñas")) {
        thumbnail = "https://images.unsplash.com/photo-1632345031435-07279326079d?w=800&q=80";
      } else if (courseTitle.includes("Farmacia")) {
        thumbnail = "https://images.unsplash.com/photo-1586015555751-63bb77f4322a?w=800&q=80";
      } else if (courseTitle.includes("Enfermeria")) {
        thumbnail = "https://images.unsplash.com/photo-1576091160550-217359f51f8c?w=800&q=80";
      } else if (courseTitle.includes("Maquillaje") || courseTitle.includes("Facial")) {
        thumbnail = "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&q=80";
      } else if (courseTitle.includes("Barberia")) {
        thumbnail = "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=800&q=80";
      }
      
      const courseId = await courseService.createCourse({
        title: courseTitle,
        description: `Programa de formación técnica profesional en ${courseTitle}. Contenido de alto rendimiento diseñado para la formación de expertos.`,
        category: "Academia Profesional",
        level: "intermediate",
        thumbnail,
        instructorId: "system",
        isPublished: true
      });

      const module1Id = await courseService.addModule(courseId, {
        courseId,
        title: "I: Introducción y Fundamentos Críticos",
        order: 0
      });

      const module2Id = await courseService.addModule(courseId, {
        courseId,
        title: "II: Perfeccionamiento y Especialización",
        order: 1
      });

      // 6 Lessons + 2 Exams
      
      // Module 1: Lessons 1-3
      for (let i = 0; i < 3; i++) {
        log(`${courseTitle}: Generando Lección ${i+1}...`);
        const content = await aiService.generateFactoryLesson(courseTitle, LESSON_TITLES[i]);
        await courseService.addLesson(courseId, module1Id, {
          courseId,
          moduleId: module1Id,
          title: LESSON_TITLES[i],
          content,
          videoUrl: "",
          order: i
        });
      }

      // Exam 1 (stays at course level / but logically belongs after M1)
      log(`${courseTitle}: Generando EXAMEN INTERMEDIO...`);
      const questions1 = await aiService.generateExamQuestions(courseTitle + " (Práctica Técnica)");
      await addDoc(collection(db, `courses/${courseId}/exams`), {
        courseId,
        title: "EXAMEN I: Validación de Competencias",
        questions: questions1,
        passingScore: 80,
        order: 3
      });

      // Module 2: Lessons 4-6
      for (let i = 3; i < 6; i++) {
        log(`${courseTitle}: Generando Lección ${i+1}...`);
        const content = await aiService.generateFactoryLesson(courseTitle, LESSON_TITLES[i]);
        await courseService.addLesson(courseId, module2Id, {
          courseId,
          moduleId: module2Id,
          title: LESSON_TITLES[i],
          content,
          videoUrl: "",
          order: i + 1
        });
      }

      // Final Exam
      log(`${courseTitle}: Generando EXAMEN FINAL...`);
      const questionsFinal = await aiService.generateExamQuestions(courseTitle + " (Certificación Final)");
      await addDoc(collection(db, `courses/${courseId}/exams`), {
        courseId,
        title: "EXAMEN FINAL: Certificación Profesional",
        questions: questionsFinal,
        passingScore: 85,
        order: 8
      });

      return true;
    } catch (error) {
      console.error(`Failure seeding ${courseTitle}:`, error);
      log(`ERROR en ${courseTitle}: ${error}`);
      return false;
    }
  },

  async seedAll(onProgress?: (msg: string) => void) {
    for (const title of COURSES_TO_GENERATE) {
      await this.seedCourse(title, onProgress);
    }
  }
};
