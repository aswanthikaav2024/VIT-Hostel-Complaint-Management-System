import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database.js';

export type ComplaintPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type ComplaintStatus = 'NEW' | 'SUBMITTED' | 'ASSIGNED' | 'IN_PROGRESS' | 'RESOLVED' | 'REOPENED' | 'REJECTED' | 'CLOSED';

export interface ComplaintAttributes {
  id: number;
  complaintCode: string;
  studentId: number;
  categoryId: number;
  subcategoryId?: number;
  title: string;
  description: string;
  hostelBlock: string;
  roomNumber: string;
  messName?: string;
  foodType?: string;
  priority: ComplaintPriority;
  status: ComplaintStatus;
  assignedStaffId?: number;
  expectedCompletionDate?: Date;
  proofImageUrl?: string;
  resolutionProofUrl?: string;
  preferredSlot?: string;
  contactPhone?: string;
  adminNotes?: string;
  staffNotes?: string;
  rejectionReason?: string;
  reopenReason?: string;
  resolvedAt?: Date;
  closedAt?: Date;
  isDraft: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ComplaintCreationAttributes extends Optional<ComplaintAttributes, 'id' | 'subcategoryId' | 'messName' | 'foodType' | 'assignedStaffId' | 'expectedCompletionDate' | 'proofImageUrl' | 'resolutionProofUrl' | 'preferredSlot' | 'contactPhone' | 'adminNotes' | 'staffNotes' | 'rejectionReason' | 'reopenReason' | 'resolvedAt' | 'closedAt' | 'isDraft'> {}

export class Complaint extends Model<ComplaintAttributes, ComplaintCreationAttributes> implements ComplaintAttributes {
  public id!: number;
  public complaintCode!: string;
  public studentId!: number;
  public categoryId!: number;
  public subcategoryId?: number;
  public title!: string;
  public description!: string;
  public hostelBlock!: string;
  public roomNumber!: string;
  public messName?: string;
  public foodType?: string;
  public priority!: ComplaintPriority;
  public status!: ComplaintStatus;
  public assignedStaffId?: number;
  public expectedCompletionDate?: Date;
  public proofImageUrl?: string;
  public resolutionProofUrl?: string;
  public preferredSlot?: string;
  public contactPhone?: string;
  public adminNotes?: string;
  public staffNotes?: string;
  public rejectionReason?: string;
  public reopenReason?: string;
  public resolvedAt?: Date;
  public closedAt?: Date;
  public isDraft!: boolean;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Complaint.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    complaintCode: {
      type: DataTypes.STRING(30),
      allowNull: false,
      unique: true,
    },
    studentId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'students',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    categoryId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'categories',
        key: 'id',
      },
    },
    subcategoryId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'subcategories',
        key: 'id',
      },
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    hostelBlock: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    roomNumber: {
      type: DataTypes.STRING(20),
      allowNull: false,
    },
    messName: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    foodType: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    priority: {
      type: DataTypes.ENUM('LOW', 'MEDIUM', 'HIGH', 'CRITICAL'),
      allowNull: false,
      defaultValue: 'MEDIUM',
    },
    status: {
      type: DataTypes.ENUM('NEW', 'SUBMITTED', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'REOPENED', 'REJECTED', 'CLOSED'),
      allowNull: false,
      defaultValue: 'SUBMITTED',
    },
    assignedStaffId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'staff',
        key: 'id',
      },
    },
    expectedCompletionDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    proofImageUrl: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    resolutionProofUrl: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    preferredSlot: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    contactPhone: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    adminNotes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    staffNotes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    rejectionReason: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    reopenReason: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    resolvedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    closedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    isDraft: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
  },
  {
    sequelize,
    tableName: 'complaints',
    timestamps: true,
  }
);
