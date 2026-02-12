/**
 * NotificationManager
 * A robust, heartbeat-driven notification service for browser reminders.
 */
class NotificationManager {
    constructor() {
        this.reminders = new Map(); // Store memory objects by ID
        this.heartbeat = null;
        this.lastTick = null;
        this.startHeartbeat();
        console.log('[NotificationManager] Heartbeat system initialized.');
    }

    /**
     * Start the 10-second heartbeat to check for due reminders
     */
    startHeartbeat() {
        if (this.heartbeat) clearInterval(this.heartbeat);

        this.heartbeat = setInterval(() => {
            const now = new Date();
            this.lastTick = now;

            console.log(`[NotificationManager] Heartbeat Tick at ${now.toLocaleTimeString()}. Active Reminders: ${this.reminders.size}`);

            this.reminders.forEach((memory, id) => {
                const targetTime = new Date(memory.dateTime);
                const diff = targetTime.getTime() - now.getTime();

                // Detailed debug for every check
                console.log(`[NotificationManager] Checking "${memory.title}": Target=${targetTime.toLocaleTimeString()}, Diff=${Math.round(diff / 1000)}s`);

                // Trigger if time is now or in the very recent past (within 60s)
                if (diff <= 1000 && diff > -60000) {
                    console.log(`[NotificationManager] 🔔 TRIGGER CONDITION MET for: ${memory.title}`);
                    this.triggerNotification(memory.title, memory.description || 'Second Brain Reminder');
                    this.reminders.delete(id);
                }
            });
        }, 10000);
    }

    /**
     * Request browser notification permissions (Must be on user gesture)
     */
    async requestPermission() {
        if (!("Notification" in window)) {
            console.error('[NotificationManager] Browser does not support notifications.');
            return false;
        }

        if (Notification.permission === "granted") return true;

        try {
            const permission = await Notification.requestPermission();
            console.log(`[NotificationManager] Permission request result: ${permission}`);
            return permission === "granted";
        } catch (error) {
            console.error('[NotificationManager] Error requesting permission:', error);
            return false;
        }
    }

    /**
     * Schedule or Update a reminder
     */
    scheduleReminder(id, title, description, dateTime) {
        const targetTime = new Date(dateTime);
        const now = new Date();

        // If it's more than 1 minute in the past, skip it to avoid spamming old notifications
        if (targetTime.getTime() < now.getTime() - 60000) {
            console.warn(`[NotificationManager] Skipping "${title}" - Expired (More than 60s ago).`);
            this.reminders.delete(id);
            return;
        }

        this.reminders.set(id, { id, title, description, dateTime });
        console.log(`[NotificationManager] 📅 Scheduled: "${title}" for ${targetTime.toLocaleTimeString()}`);
    }

    /**
     * Sync multiple reminders
     */
    syncReminders(memories) {
        let count = 0;
        memories.forEach(memory => {
            if (!memory.isCompleted) {
                this.scheduleReminder(memory._id, memory.title, memory.description, memory.dateTime);
                count++;
            }
        });
        console.log(`[NotificationManager] Synchronized ${count} active reminders.`);
    }

    /**
     * Instant Test
     */
    async instantTest() {
        console.log('[NotificationManager] Running instant test...');
        this.triggerNotification('Test Notification 🚀', 'If you see this, notifications are working perfectly!');
        return true;
    }

    /**
     * Trigger UI Notification
     */
    triggerNotification(title, body) {
        console.log(`[NotificationManager] Triggering Notification UI for "${title}"...`);

        // Always try to show a JS Alert as a secondary fallback for reliability
        // (Removing the confirm and using a simple alert for less friction)
        const fallbackMsg = `🔔 REMINDER: ${title}\n${body}`;

        if (Notification.permission !== "granted") {
            console.warn(`[NotificationManager] Permission blocked. Showing alert fallback.`);
            alert(fallbackMsg + "\n\n(Note: Browser notifications are currently blocked)");
            return;
        }

        try {
            const notification = new Notification(title, {
                body: body,
                icon: '/vite.svg',
                requireInteraction: true,
                vibrate: [200, 100, 200]
            });

            notification.onclick = () => {
                window.focus();
                notification.close();
            };

            // If we are here, at least try to log success
            console.log('[NotificationManager] Successful execution of new Notification()');

        } catch (err) {
            console.error('[NotificationManager] ❌ Browser rejected Notification object:', err);
            alert(fallbackMsg + "\n\n(Browser Error: " + err.message + ")");
        }
    }
}

export const notificationService = new NotificationManager();
