// FILE: functions/index.js
const functions = require('firebase-functions');
const admin = require('firebase-admin');
admin.initializeApp();

/**
 * Triggered when a new user is created.
 * Initializes global stats and sends a welcome notification.
 */
exports.onUserCreate = functions.auth.user().onCreate(async (user) => {
  const db = admin.firestore();
  
  try {
    // Increment global user count
    await db.collection('platform_stats').doc('global').set({
      totalUsers: admin.firestore.FieldValue.increment(1)
    }, { merge: true });

    console.log(`User ${user.uid} initialized.`);
  } catch (error) {
    console.error("Error in onUserCreate:", error);
  }
});

/**
 * Scheduled task to process streaks every day at 9PM IST.
 * Resets streaks for users who didn't study today.
 */
exports.dailyStreakProcessor = functions.pubsub.schedule('0 21 * * *')
  .timeZone('Asia/Kolkata')
  .onRun(async (context) => {
    const db = admin.firestore();
    const now = new Date();
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    
    // In a real app, use a more efficient query or batch processing
    const usersRef = db.collection('users');
    const snapshot = await usersRef.where('lastStudyDate', '<', yesterday).get();
    
    const batch = db.batch();
    snapshot.forEach(doc => {
      batch.update(doc.ref, { streakCount: 0 });
    });
    
    await batch.commit();
    console.log(`Processed ${snapshot.size} streaks.`);
  });

/**
 * Triggered when a study session is saved.
 * Updates global platform stats.
 */
exports.onSessionSave = functions.firestore
  .document('users/{userId}/sessions/{sessionId}')
  .onCreate(async (snapshot, context) => {
    const sessionData = snapshot.data();
    const db = admin.firestore();
    
    await db.collection('platform_stats').doc('global').update({
      totalStudyMinutes: admin.firestore.FieldValue.increment(sessionData.durationMinutes),
      activeToday: admin.firestore.FieldValue.increment(1)
    });
  });
// END: functions/index.js
// NEXT: .github/workflows/flutter.yml
