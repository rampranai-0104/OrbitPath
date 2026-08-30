import { initDB } from './db';

const normalizeDoc = (doc, extraFields = {}) => {
  if (!doc) return null;
  const id = doc._id || doc.id;
  return {
    ...doc,
    id,
    _id: id,
    ...extraFields
  };
};

export const NO_OFFLINE_DATA_MESSAGE = 'No offline data available yet. Connect to the internet to load your information.';

export const studentStore = {
  /**
   * Save and get student profile
   */
  saveProfile: async (profile, userId) => {
    try {
      const db = await initDB();
      await db.put('students', {
        id: `profile_${userId}`,
        userId,
        data: profile,
        cachedAt: new Date().toISOString()
      });
      return true;
    } catch (err) {
      console.warn('[studentStore] saveProfile failed:', err);
      return false;
    }
  },

  getProfile: async (userId) => {
    try {
      const db = await initDB();
      const record = await db.get('students', `profile_${userId}`);
      return record ? record.data : null;
    } catch (err) {
      console.warn('[studentStore] getProfile failed:', err);
      return null;
    }
  },

  /**
   * Academic Records
   */
  saveAcademicRecords: async (records = [], userId) => {
    try {
      const db = await initDB();
      const tx = db.transaction('academicRecords', 'readwrite');
      for (const r of records) {
        if (r) await tx.store.put(normalizeDoc(r, { userId }));
      }
      await tx.done;
      return true;
    } catch (err) {
      console.warn('[studentStore] saveAcademicRecords failed:', err);
      return false;
    }
  },

  getAcademicRecords: async (userId) => {
    try {
      const db = await initDB();
      const all = await db.getAll('academicRecords');
      return userId ? all.filter((r) => r.userId === userId || !r.userId) : all;
    } catch (err) {
      console.warn('[studentStore] getAcademicRecords failed:', err);
      return [];
    }
  },

  /**
   * Student Progress
   */
  saveProgress: async (progress, userId) => {
    try {
      const db = await initDB();
      await db.put('studentProgress', {
        id: `progress_${userId}`,
        userId,
        data: progress,
        cachedAt: new Date().toISOString()
      });
      return true;
    } catch (err) {
      console.warn('[studentStore] saveProgress failed:', err);
      return false;
    }
  },

  getProgress: async (userId) => {
    try {
      const db = await initDB();
      const record = await db.get('studentProgress', `progress_${userId}`);
      return record ? record.data : null;
    } catch (err) {
      console.warn('[studentStore] getProgress failed:', err);
      return null;
    }
  },

  /**
   * Skills
   */
  saveSkills: async (skills = [], userId) => {
    try {
      const db = await initDB();
      const tx = db.transaction('skills', 'readwrite');
      for (const s of skills) {
        if (s) await tx.store.put(normalizeDoc(s, { userId }));
      }
      await tx.done;
      return true;
    } catch (err) {
      console.warn('[studentStore] saveSkills failed:', err);
      return false;
    }
  },

  getSkills: async (userId) => {
    try {
      const db = await initDB();
      const all = await db.getAll('skills');
      return userId ? all.filter((s) => s.userId === userId || !s.userId) : all;
    } catch (err) {
      console.warn('[studentStore] getSkills failed:', err);
      return [];
    }
  },

  /**
   * Career Goals
   */
  saveCareerGoals: async (goals = [], userId) => {
    try {
      const db = await initDB();
      const tx = db.transaction('careerGoals', 'readwrite');
      for (const g of goals) {
        if (g) await tx.store.put(normalizeDoc(g, { userId }));
      }
      await tx.done;
      return true;
    } catch (err) {
      console.warn('[studentStore] saveCareerGoals failed:', err);
      return false;
    }
  },

  getCareerGoals: async (userId) => {
    try {
      const db = await initDB();
      const all = await db.getAll('careerGoals');
      return userId ? all.filter((g) => g.userId === userId || !g.userId) : all;
    } catch (err) {
      console.warn('[studentStore] getCareerGoals failed:', err);
      return [];
    }
  },

  /**
   * Achievements
   */
  saveAchievements: async (achievements = [], userId) => {
    try {
      const db = await initDB();
      const tx = db.transaction('achievements', 'readwrite');
      for (const a of achievements) {
        if (a) await tx.store.put(normalizeDoc(a, { userId }));
      }
      await tx.done;
      return true;
    } catch (err) {
      console.warn('[studentStore] saveAchievements failed:', err);
      return false;
    }
  },

  getAchievements: async (userId) => {
    try {
      const db = await initDB();
      const all = await db.getAll('achievements');
      return userId ? all.filter((a) => a.userId === userId || !a.userId) : all;
    } catch (err) {
      console.warn('[studentStore] getAchievements failed:', err);
      return [];
    }
  },

  /**
   * Notifications
   */
  saveNotifications: async (notifications = [], userId) => {
    try {
      const db = await initDB();
      const tx = db.transaction('notifications', 'readwrite');
      for (const n of notifications) {
        if (n) await tx.store.put(normalizeDoc(n, { userId }));
      }
      await tx.done;
      return true;
    } catch (err) {
      console.warn('[studentStore] saveNotifications failed:', err);
      return false;
    }
  },

  getNotifications: async (userId) => {
    try {
      const db = await initDB();
      const all = await db.getAll('notifications');
      return userId ? all.filter((n) => n.userId === userId || !n.userId) : all;
    } catch (err) {
      console.warn('[studentStore] getNotifications failed:', err);
      return [];
    }
  }
};

export default studentStore;
