import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database.js';

export interface StudentAttributes {
  id: number;
  userId: number;
  registerNumber: string;
  fullName: string;
  hostelBlock: string;
  roomNumber: string;
  floorNumber?: number;
  yearOfStudy?: number;
  programme?: string;
  emergencyContact?: string;
}

export interface StudentCreationAttributes extends Optional<StudentAttributes, 'id' | 'floorNumber' | 'yearOfStudy' | 'programme' | 'emergencyContact'> {}

export class Student extends Model<StudentAttributes, StudentCreationAttributes> implements StudentAttributes {
  public id!: number;
  public userId!: number;
  public registerNumber!: string;
  public fullName!: string;
  public hostelBlock!: string;
  public roomNumber!: string;
  public floorNumber?: number;
  public yearOfStudy?: number;
  public programme?: string;
  public emergencyContact?: string;
}

Student.init(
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
    registerNumber: {
      type: DataTypes.STRING(30),
      allowNull: false,
      unique: true,
    },
    fullName: {
      type: DataTypes.STRING(100),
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
    floorNumber: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    yearOfStudy: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    programme: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    emergencyContact: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'students',
    timestamps: true,
  }
);
