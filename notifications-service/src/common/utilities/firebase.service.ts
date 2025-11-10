import * as admin from 'firebase-admin';

export class FirebaseService {
  private static app: admin.app.App;

  // Initialize Firebase app singleton
  private static getFirebaseApp(): admin.app.App {
    if (!this.app) {
      this.app = admin.initializeApp({
        credential: admin.credential.cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
        }),
      });
    }
    return this.app;
  }

  private static getMessaging(): admin.messaging.Messaging {
    return this.getFirebaseApp().messaging();
  }

  // Send to a single device token
  static async sendToDevice(
    token: string,
    title: string,
    body: string,
    data?: Record<string, string>
  ) {
    if (!token) return;

    const messaging = this.getMessaging();
    await messaging.send({
      token,
      notification: { title, body },
      data: data || {},
    });
  }

  // Send to multiple device tokens (works on all firebase-admin versions)
  static async sendToDevices(
    tokens: string[],
    title: string,
    body: string,
    data?: Record<string, string>
  ) {
    if (!tokens || !tokens.length) return;

    const messaging = this.getMessaging();
    const batchSize = 500; // optional batching for large lists

    for (let i = 0; i < tokens.length; i += batchSize) {
      const batch = tokens.slice(i, i + batchSize);
      const results = await Promise.allSettled(
        batch.map(token =>
          messaging.send({
            token,
            notification: { title, body },
            data: data || {},
          })
        )
      );

      const successCount = results.filter(r => r.status === 'fulfilled').length;
      const failureCount = results.filter(r => r.status === 'rejected').length;

      console.log(`Batch sent: ${successCount} succeeded, ${failureCount} failed`);
    }
  }

  // Send to a topic
  static async sendToTopic(
    topic: string,
    title: string,
    body: string,
    data?: Record<string, string>
  ) {
    if (!topic) return;

    const messaging = this.getMessaging();
    await messaging.send({
      topic,
      notification: { title, body },
      data: data || {},
    });
  }

  // Subscribe tokens to a topic
  static async subscribeToTopic(tokens: string[], topic: string) {
    if (!tokens || !tokens.length || !topic) return;
    const messaging = this.getMessaging();
    await messaging.subscribeToTopic(tokens, topic);
  }

  // Unsubscribe tokens from a topic
  static async unsubscribeFromTopic(tokens: string[], topic: string) {
    if (!tokens || !tokens.length || !topic) return;
    const messaging = this.getMessaging();
    await messaging.unsubscribeFromTopic(tokens, topic);
  }
}
