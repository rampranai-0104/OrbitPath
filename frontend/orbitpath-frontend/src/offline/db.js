import { openDB } from 'idb';

export const DB_NAME = 'orbitpath-offline';
export const DB_VERSION = 1;

/**
 * Initialize and return the single OrbitPath IndexedDB database.
 */
export const initDB = async () => {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      // 1. Students store
      if (!db.objectStoreNames.contains('students')) {
        const studentStore = db.createObjectStore('students', { keyPath: 'id' });
        studentStore.createIndex('coordinatorId', 'assignedCoordinator');
        studentStore.createIndex('riskLevel', 'riskLevel');
        studentStore.createIndex('updatedAt', 'updatedAt');
      }

      // 2. Academic Records
      if (!db.objectStoreNames.contains('academicRecords')) {
        const academicStore = db.createObjectStore('academicRecords', { keyPath: 'id' });
        academicStore.createIndex('studentId', 'student');
        academicStore.createIndex('userId', 'userId');
        academicStore.createIndex('updatedAt', 'updatedAt');
      }

      // 3. Student Progress
      if (!db.objectStoreNames.contains('studentProgress')) {
        const progressStore = db.createObjectStore('studentProgress', { keyPath: 'id' });
        progressStore.createIndex('studentId', 'student');
        progressStore.createIndex('userId', 'userId');
      }

      // 4. Skills
      if (!db.objectStoreNames.contains('skills')) {
        const skillStore = db.createObjectStore('skills', { keyPath: 'id' });
        skillStore.createIndex('userId', 'userId');
      }

      // 5. Career Goals
      if (!db.objectStoreNames.contains('careerGoals')) {
        const goalStore = db.createObjectStore('careerGoals', { keyPath: 'id' });
        goalStore.createIndex('userId', 'userId');
      }

      // 6. Achievements
      if (!db.objectStoreNames.contains('achievements')) {
        const achieveStore = db.createObjectStore('achievements', { keyPath: 'id' });
        achieveStore.createIndex('userId', 'userId');
      }

      // 7. Interactions
      if (!db.objectStoreNames.contains('interactions')) {
        const interStore = db.createObjectStore('interactions', { keyPath: 'id' });
        interStore.createIndex('studentId', 'student');
        interStore.createIndex('coordinatorId', 'coordinator');
        interStore.createIndex('date', 'date');
      }

      // 8. Support Plans
      if (!db.objectStoreNames.contains('supportPlans')) {
        const planStore = db.createObjectStore('supportPlans', { keyPath: 'id' });
        planStore.createIndex('studentId', 'student');
        planStore.createIndex('status', 'status');
      }

      // 9. Follow Ups
      if (!db.objectStoreNames.contains('followUps')) {
        const followStore = db.createObjectStore('followUps', { keyPath: 'id' });
        followStore.createIndex('studentId', 'student');
        followStore.createIndex('status', 'status');
        followStore.createIndex('scheduledDate', 'scheduledDate');
      }

      // 10. Alerts
      if (!db.objectStoreNames.contains('alerts')) {
        const alertStore = db.createObjectStore('alerts', { keyPath: 'id' });
        alertStore.createIndex('studentId', 'student');
        alertStore.createIndex('severity', 'severity');
        alertStore.createIndex('isRead', 'isRead');
      }

      // 11. Action Items
      if (!db.objectStoreNames.contains('actionItems')) {
        const itemStore = db.createObjectStore('actionItems', { keyPath: 'id' });
        itemStore.createIndex('status', 'status');
      }

      // 12. Notifications
      if (!db.objectStoreNames.contains('notifications')) {
        const notifStore = db.createObjectStore('notifications', { keyPath: 'id' });
        notifStore.createIndex('userId', 'userId');
        notifStore.createIndex('isRead', 'isRead');
      }

      // 13. Coordinator info & Dashboard summaries
      if (!db.objectStoreNames.contains('coordinator')) {
        db.createObjectStore('coordinator', { keyPath: 'key' });
      }

      // 14. Sync Metadata (records lastSyncAt per user & resource)
      if (!db.objectStoreNames.contains('syncMetadata')) {
        db.createObjectStore('syncMetadata', { keyPath: 'resourceKey' });
      }
    }
  });
};

export default initDB;
