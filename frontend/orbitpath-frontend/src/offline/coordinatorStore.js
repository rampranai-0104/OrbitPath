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

export const coordinatorStore = {
  /**
   * Save or overwrite the assigned students for this coordinator
   */
  saveAssignedStudents: async (students = [], coordinatorId) => {
    try {
      const db = await initDB();
      const tx = db.transaction('students', 'readwrite');
      for (const s of students) {
        if (s) {
          const doc = normalizeDoc(s, { coordinatorId });
          await tx.store.put(doc);
        }
      }
      await tx.done;
      return true;
    } catch (err) {
      console.warn('[coordinatorStore] saveAssignedStudents failed:', err);
      return false;
    }
  },

  /**
   * Incremental upsert: update or insert only changed student records
   */
  upsertStudents: async (changedStudents = [], coordinatorId) => {
    try {
      const db = await initDB();
      const tx = db.transaction('students', 'readwrite');
      for (const s of changedStudents) {
        if (s) {
          const doc = normalizeDoc(s, { coordinatorId });
          await tx.store.put(doc);
        }
      }
      await tx.done;
      return true;
    } catch (err) {
      console.warn('[coordinatorStore] upsertStudents failed:', err);
      return false;
    }
  },

  /**
   * Read assigned students from IndexedDB with optional filtering
   */
  getAssignedStudents: async (coordinatorId, filters = {}) => {
    try {
      const db = await initDB();
      const all = await db.getAll('students');
      
      // Filter by coordinator if specified
      let results = coordinatorId
        ? all.filter((s) => s.coordinatorId === coordinatorId || s.assignedCoordinator === coordinatorId || !s.coordinatorId)
        : all;

      // Filter by risk level
      if (filters.riskLevel) {
        results = results.filter((s) => s.riskLevel?.toUpperCase() === filters.riskLevel.toUpperCase());
      }

      // Filter by grade
      if (filters.grade) {
        results = results.filter((s) => s.grade === filters.grade);
      }

      // Filter by status
      if (filters.status) {
        results = results.filter((s) => s.status?.toUpperCase() === filters.status.toUpperCase());
      }

      // Search by name or roll number
      if (filters.search) {
        const q = filters.search.toLowerCase();
        results = results.filter((s) =>
          s.firstName?.toLowerCase().includes(q) ||
          s.lastName?.toLowerCase().includes(q) ||
          s.rollNo?.toLowerCase().includes(q)
        );
      }

      return results;
    } catch (err) {
      console.warn('[coordinatorStore] getAssignedStudents failed:', err);
      return [];
    }
  },

  /**
   * Get single student by ID
   */
  getStudentById: async (id) => {
    try {
      const db = await initDB();
      return await db.get('students', id);
    } catch (err) {
      console.warn('[coordinatorStore] getStudentById failed:', err);
      return null;
    }
  },

  /**
   * Dashboard statistics cache
   */
  saveDashboardStats: async (stats, coordinatorId = 'default') => {
    try {
      const db = await initDB();
      await db.put('coordinator', {
        key: `stats_${coordinatorId}`,
        data: stats,
        cachedAt: new Date().toISOString()
      });
      return true;
    } catch (err) {
      console.warn('[coordinatorStore] saveDashboardStats failed:', err);
      return false;
    }
  },

  getDashboardStats: async (coordinatorId = 'default') => {
    try {
      const db = await initDB();
      const record = await db.get('coordinator', `stats_${coordinatorId}`);
      return record ? record.data : null;
    } catch (err) {
      console.warn('[coordinatorStore] getDashboardStats failed:', err);
      return null;
    }
  },

  /**
   * Follow-ups
   */
  saveFollowUps: async (followUps = [], coordinatorId) => {
    try {
      const db = await initDB();
      const tx = db.transaction('followUps', 'readwrite');
      for (const f of followUps) {
        if (f) await tx.store.put(normalizeDoc(f, { coordinatorId }));
      }
      await tx.done;
      return true;
    } catch (err) {
      console.warn('[coordinatorStore] saveFollowUps failed:', err);
      return false;
    }
  },

  getFollowUps: async (coordinatorId) => {
    try {
      const db = await initDB();
      const all = await db.getAll('followUps');
      return coordinatorId
        ? all.filter((f) => f.coordinatorId === coordinatorId || !f.coordinatorId)
        : all;
    } catch (err) {
      console.warn('[coordinatorStore] getFollowUps failed:', err);
      return [];
    }
  },

  /**
   * Support Plans
   */
  saveSupportPlans: async (supportPlans = [], coordinatorId) => {
    try {
      const db = await initDB();
      const tx = db.transaction('supportPlans', 'readwrite');
      for (const p of supportPlans) {
        if (p) await tx.store.put(normalizeDoc(p, { coordinatorId }));
      }
      await tx.done;
      return true;
    } catch (err) {
      console.warn('[coordinatorStore] saveSupportPlans failed:', err);
      return false;
    }
  },

  getSupportPlans: async (studentId = null) => {
    try {
      const db = await initDB();
      const all = await db.getAll('supportPlans');
      if (studentId) {
        return all.filter((p) => (p.student?._id || p.student) === studentId);
      }
      return all;
    } catch (err) {
      console.warn('[coordinatorStore] getSupportPlans failed:', err);
      return [];
    }
  },

  /**
   * Alerts
   */
  saveAlerts: async (alerts = []) => {
    try {
      const db = await initDB();
      const tx = db.transaction('alerts', 'readwrite');
      for (const a of alerts) {
        if (a) await tx.store.put(normalizeDoc(a));
      }
      await tx.done;
      return true;
    } catch (err) {
      console.warn('[coordinatorStore] saveAlerts failed:', err);
      return false;
    }
  },

  getAlerts: async () => {
    try {
      const db = await initDB();
      return await db.getAll('alerts');
    } catch (err) {
      console.warn('[coordinatorStore] getAlerts failed:', err);
      return [];
    }
  },

  /**
   * Interactions
   */
  saveInteractions: async (interactions = [], coordinatorId) => {
    try {
      const db = await initDB();
      const tx = db.transaction('interactions', 'readwrite');
      for (const i of interactions) {
        if (i) await tx.store.put(normalizeDoc(i, { coordinatorId }));
      }
      await tx.done;
      return true;
    } catch (err) {
      console.warn('[coordinatorStore] saveInteractions failed:', err);
      return false;
    }
  },

  getInteractions: async (studentId = null) => {
    try {
      const db = await initDB();
      const all = await db.getAll('interactions');
      if (studentId) {
        return all.filter((i) => (i.student?._id || i.student) === studentId);
      }
      return all;
    } catch (err) {
      console.warn('[coordinatorStore] getInteractions failed:', err);
      return [];
    }
  },

  /**
   * Action Items
   */
  saveActionItems: async (items = [], coordinatorId) => {
    try {
      const db = await initDB();
      const tx = db.transaction('actionItems', 'readwrite');
      for (const item of items) {
        if (item) await tx.store.put(normalizeDoc(item, { coordinatorId }));
      }
      await tx.done;
      return true;
    } catch (err) {
      console.warn('[coordinatorStore] saveActionItems failed:', err);
      return false;
    }
  },

  getActionItems: async (coordinatorId) => {
    try {
      const db = await initDB();
      const all = await db.getAll('actionItems');
      return coordinatorId
        ? all.filter((a) => a.coordinatorId === coordinatorId || !a.coordinatorId)
        : all;
    } catch (err) {
      console.warn('[coordinatorStore] getActionItems failed:', err);
      return [];
    }
  }
};

export default coordinatorStore;
