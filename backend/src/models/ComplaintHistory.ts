import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database.js';

export interface ComplaintHistoryAttributes {
  id: number;
  complaintId: number;
  changedByUserId?: number;
  changedByName: string;
  changedByRole: string;
  previousStatus?: string;
  newStatus: string;
  action: string;
  remarks?: string;
  createdAt?: Date;
}

export interface ComplaintHistoryCreationAttributes extends Optional<ComplaintHistoryAttributes, 'id' | 'changedByUserId' | 'previousStatus' | 'remarks' | 'createdAt'> {}

export class ComplaintHistory extends Model<ComplaintHistoryAttributes, ComplaintHistoryCreationAttributes> implements ComplaintHistoryAttributes {
  public id!: number;
  public complaintId!: number;
  public changedByUserId?: number;
  public changedByName!: string;
  public changedByRole!: string;
  public previousStatus?: string;
  public newStatus!: string;
  public action!: string;
  public remarks?: string;

  public readonly createdAt!: Date;
}

ComplaintHistory.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    complaintId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'complaints',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    changedByUserId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id',
      },
    },
    changedByName: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    changedByRole: {
      type: DataTypes.STRING(30),
      allowNull: false,
    },
    previousStatus: {
      type: DataTypes.STRING(30),
      allowNull: true,
    },
    newStatus: {
      type: DataTypes.STRING(30),
      allowNull: false,
    },
    action: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    remarks: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'complaint_history',
    timestamps: true,
    updatedAt: false,
  }
);
