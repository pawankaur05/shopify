import Notification from "../models/Notification.js";

// Create a notification
export const createNotification = async ({
  userId,
  title,
  message,
  type = "general",
  relatedId = null,
}) => {
  try {
    const notification = await Notification.create({
      userId,
      title,
      message,
      type,
      relatedId,
    });

    return notification;
  } catch (error) {
    console.error("Create Notification Error:", error.message);
    throw error;
  }
};

// Get all notifications for a user
export const getUserNotifications = async (userId) => {
  try {
    const notifications = await Notification.find({ userId })
      .sort({ createdAt: -1 });

    return notifications;
  } catch (error) {
    console.error("Get Notifications Error:", error.message);
    throw error;
  }
};

// Get unread notification count
export const getUnreadNotificationCount = async (userId) => {
  try {
    const count = await Notification.countDocuments({
      userId,
      isRead: false,
    });

    return count;
  } catch (error) {
    console.error("Unread Notification Count Error:", error.message);
    throw error;
  }
};

// Mark a notification as read
export const markNotificationAsRead = async (
  notificationId,
  userId
) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      {
        _id: notificationId,
        userId,
      },
      {
        isRead: true,
      },
      {
        new: true,
      }
    );

    return notification;
  } catch (error) {
    console.error("Mark Notification Read Error:", error.message);
    throw error;
  }
};

// Mark all notifications as read
export const markAllNotificationsAsRead = async (userId) => {
  try {
    const result = await Notification.updateMany(
      {
        userId,
        isRead: false,
      },
      {
        isRead: true,
      }
    );

    return result;
  } catch (error) {
    console.error("Mark All Notifications Read Error:", error.message);
    throw error;
  }
};

// Delete a notification
export const deleteNotification = async (
  notificationId,
  userId
) => {
  try {
    const notification = await Notification.findOneAndDelete({
      _id: notificationId,
      userId,
    });

    return notification;
  } catch (error) {
    console.error("Delete Notification Error:", error.message);
    throw error;
  }
};

// Delete all notifications for a user
export const deleteAllNotifications = async (userId) => {
  try {
    const result = await Notification.deleteMany({
      userId,
    });

    return result;
  } catch (error) {
    console.error("Delete All Notifications Error:", error.message);
    throw error;
  }
};