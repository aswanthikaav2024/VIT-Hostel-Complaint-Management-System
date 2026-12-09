import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database.js';

export interface StaffAttributes {
  id: number;
  userId: number;
  staffId: string;
  fullName: string;
  departmentId: number;
  phone: string;
  designation?: string;
  activeTasksCount: number;
  rating?: number;
  shift?: string;
}

export interface StaffCreationAttributes extends Optional<StaffAttributes, 'id' | 'designation' | 'activeTasksCount' | 'rating' | 'shift'> {}

export class Staff extends Model<StaffAttributes, StaffCreationAttributes> implements StaffAttributes {
  public id!: number;
  public userId!: number;
  public staffId!: string;
  public fullName!: string;
  public departmentId!: number;
  public phone!: string;
  public designation?: string;
  public activeTasksCount!: number;
  public rating?: number;
  public shift?: string;
}

Staff.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    staffId: {
      type: DataTypes.STRING(30),
      allowNull: false,
      unique: true,
    },
    fullName: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    departmentId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'departments',
        key: 'id',
      },
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: false,
    },
    designation: {
      type: DataTypes.STRING(100),
      allowNull: true,
      defaultValue: 'Maintenance Technician',
    },
    activeTasksCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    rating: {
      type: DataTypes.FLOAT,
      allowNull: true,
      defaultValue: 4.8,
    },
    shift: {
      type: DataTypes.STRING(50),
      allowNull: true,
      defaultValue: 'Day Shift (8 AM - 5 PM)',
    },
  },
  {
    sequelize,
    tableName: 'staff',
    timestamps: true,
  }
);
