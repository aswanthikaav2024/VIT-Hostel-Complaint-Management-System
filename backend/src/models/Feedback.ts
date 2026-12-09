import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database.js';

export interface FeedbackAttributes {
  id: number;
  complaintId: number;
  studentId: number;
  rating: number; // 1 to 5
  isResolvedSatisfied: boolean;
  wasOnTime: boolean;
  comments?: string;
  createdAt?: Date;
}

export interface FeedbackCreationAttributes extends Optional<FeedbackAttributes, 'id' | 'comments' | 'createdAt'> {}

export class Feedback extends Model<FeedbackAttributes, FeedbackCreationAttributes> implements FeedbackAttributes {
  public id!: number;
  public complaintId!: number;
  public studentId!: number;
  public rating!: number;
  public isResolvedSatisfied!: boolean;
  public wasOnTime!: boolean;
  public comments?: string;

  public readonly createdAt!: Date;
}

Feedback.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    complaintId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
      references: {
        model: 'complaints',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    studentId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'students',
        key: 'id',
      },
    },
    rating: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1,
        max: 5,
      },
    },
    isResolvedSatisfied: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    wasOnTime: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    comments: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'feedbacks',
    timestamps: true,
    updatedAt: false,
  }
);
