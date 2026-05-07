import { 
  collection, 
  getDocs, 
  query, 
  where, 
  doc, 
  updateDoc,
  deleteDoc,
  getDoc,
  setDoc
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { UserProfile, Progress, Course } from '../types';

export const adminService = {
  // User Management
  async getAllUsers(): Promise<UserProfile[]> {
    const querySnapshot = await getDocs(collection(db, 'users'));
    return querySnapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() } as UserProfile));
  },

  async updateUserRole(uid: string, role: 'admin' | 'student') {
    await updateDoc(doc(db, 'users', uid), { role });
  },

  async getUserProgress(userId: string): Promise<Progress[]> {
    const q = query(collection(db, 'progress'), where('userId', '==', userId));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as Progress));
  },

  async deleteUser(uid: string) {
    try {
      // 1. Find all progress records
      const progressQ = query(collection(db, 'progress'), where('userId', '==', uid));
      const progressSnap = await getDocs(progressQ);
      
      // 2. Perform deletions sequentially to ensure completion without batch limits
      const deletions = progressSnap.docs.map(d => deleteDoc(doc(db, 'progress', d.id)));
      
      // 3. Delete user profile document
      deletions.push(deleteDoc(doc(db, 'users', uid)));
      
      await Promise.all(deletions);
    } catch (error) {
      console.error("Error in deleteUser:", error);
      throw error;
    }
  },

  async clearUserData(uid: string) {
    try {
      const progressQ = query(collection(db, 'progress'), where('userId', '==', uid));
      const progressSnap = await getDocs(progressQ);
      const deletions = progressSnap.docs.map(d => deleteDoc(doc(db, 'progress', d.id)));
      await Promise.all(deletions);
    } catch (error) {
      console.error("Error in clearUserData:", error);
      throw error;
    }
  },

  // Institutional Info
  async getInstitutionalInfo() {
    try {
      const docSnap = await getDoc(doc(db, 'settings', 'institutional'));
      if (docSnap.exists()) {
        return docSnap.data() as {mission: string; vision: string; values: string};
      }
    } catch (e) {
      console.error(e);
    }
    
    // Professional defaults as requested
    return {
      mission: 'Brindar educación técnica accesible, moderna y de alta calidad mediante el uso estratégico de tecnología innovadora e inteligencia artificial, preparando a los profesionales para los desafíos del mercado global.',
      vision: 'Convertirse en la plataforma líder de formación digital y técnica en Latinoamérica, reconocida por su excelencia académica y su capacidad para transformar vidas a través del aprendizaje continuo.',
      values: 'Innovación, Excelencia, Integridad, Accesibilidad, Compromiso, Liderazgo, Aprendizaje Continuo'
    };
  },

  async updateInstitutionalInfo(data: { mission: string, vision: string, values: string }) {
    await setDoc(doc(db, 'settings', 'institutional'), {
      ...data,
      updatedAt: new Date().toISOString()
    });
  },

  // Analytics
  async getDashboardStats() {
    const [usersSnap, coursesSnap, progressSnap] = await Promise.all([
      getDocs(collection(db, 'users')),
      getDocs(query(collection(db, 'courses'), where('isPublished', '==', true))),
      getDocs(collection(db, 'progress'))
    ]);

    const users = usersSnap.size;
    const courses = coursesSnap.size;
    const enrollments = progressSnap.size;

    // Calculate completions
    const progressDocs = progressSnap.docs.map(d => d.data() as Progress);
    const totalCompletions = progressDocs.filter(p => p.status === 'completed').length;

    return {
      totalUsers: users,
      totalCourses: courses,
      totalEnrollments: enrollments,
      totalCompletions: totalCompletions,
      recentEnrollments: progressDocs
        .sort((a, b) => new Date(b.enrolledAt).getTime() - new Date(a.enrolledAt).getTime())
        .slice(0, 10)
    };
  }
};
