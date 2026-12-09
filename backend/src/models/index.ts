import { User } from './User.js';
import { Department } from './Department.js';
import { Student } from './Student.js';
import { Staff } from './Staff.js';
import { Category } from './Category.js';
import { Subcategory } from './Subcategory.js';
import { Complaint } from './Complaint.js';
import { ComplaintHistory } from './ComplaintHistory.js';
import { Feedback } from './Feedback.js';
import { Notification } from './Notification.js';

// User <-> Student
User.hasOne(Student, { foreignKey: 'userId', as: 'studentProfile' });
Student.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// User <-> Staff
User.hasOne(Staff, { foreignKey: 'userId', as: 'staffProfile' });
Staff.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Department <-> Staff
Department.hasMany(Staff, { foreignKey: 'departmentId', as: 'staffMembers' });
Staff.belongsTo(Department, { foreignKey: 'departmentId', as: 'department' });

// Department <-> Category
Department.hasMany(Category, { foreignKey: 'departmentId', as: 'categories' });
Category.belongsTo(Department, { foreignKey: 'departmentId', as: 'department' });

// Category <-> Subcategory
Category.hasMany(Subcategory, { foreignKey: 'categoryId', as: 'subcategories' });
Subcategory.belongsTo(Category, { foreignKey: 'categoryId', as: 'category' });

// Student <-> Complaint
Student.hasMany(Complaint, { foreignKey: 'studentId', as: 'complaints' });
Complaint.belongsTo(Student, { foreignKey: 'studentId', as: 'student' });

// Category <-> Complaint
Category.hasMany(Complaint, { foreignKey: 'categoryId', as: 'complaints' });
Complaint.belongsTo(Category, { foreignKey: 'categoryId', as: 'category' });

// Subcategory <-> Complaint
Subcategory.hasMany(Complaint, { foreignKey: 'subcategoryId', as: 'complaints' });
Complaint.belongsTo(Subcategory, { foreignKey: 'subcategoryId', as: 'subcategory' });

// Staff <-> Complaint
Staff.hasMany(Complaint, { foreignKey: 'assignedStaffId', as: 'assignedComplaints' });
Complaint.belongsTo(Staff, { foreignKey: 'assignedStaffId', as: 'assignedStaff' });

// Complaint <-> ComplaintHistory
Complaint.hasMany(ComplaintHistory, { foreignKey: 'complaintId', as: 'history' });
ComplaintHistory.belongsTo(Complaint, { foreignKey: 'complaintId', as: 'complaint' });

// User <-> ComplaintHistory
User.hasMany(ComplaintHistory, { foreignKey: 'changedByUserId', as: 'actionHistories' });
ComplaintHistory.belongsTo(User, { foreignKey: 'changedByUserId', as: 'changedByUser' });

// Complaint <-> Feedback
Complaint.hasOne(Feedback, { foreignKey: 'complaintId', as: 'feedback' });
Feedback.belongsTo(Complaint, { foreignKey: 'complaintId', as: 'complaint' });

// Student <-> Feedback
Student.hasMany(Feedback, { foreignKey: 'studentId', as: 'feedbacks' });
Feedback.belongsTo(Student, { foreignKey: 'studentId', as: 'student' });

// User <-> Notification
User.hasMany(Notification, { foreignKey: 'userId', as: 'notifications' });
Notification.belongsTo(User, { foreignKey: 'userId', as: 'user' });

export {
  User,
  Department,
  Student,
  Staff,
  Category,
  Subcategory,
  Complaint,
  ComplaintHistory,
  Feedback,
  Notification,
};
