import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database.js';

export interface DepartmentAttributes {
  id: number;
  code: string;
  name: string;
  description?: string;
  leadName?: string;
  contactEmail?: string;
  contactPhone?: string;
  isActive: boolean;
}

export interface DepartmentCreationAttributes extends Optional<DepartmentAttributes, 'id' | 'description' | 'leadName' | 'contactEmail' | 'contactPhone' | 'isActive'> {}

export class Department extends Model<DepartmentAttributes, DepartmentCreationAttributes> implements DepartmentAttributes {
  public id!: number;
  public code!: string;
  public name!: string;
  public description?: string;
  public leadName?: string;
  public contactEmail?: string;
  public contactPhone?: string;
  public isActive!: boolean;
}

Department.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    code: {
      type: DataTypes.STRING(30),
      allowNull: false,
      unique: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    leadName: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    contactEmail: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    contactPhone: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
  },
  {
    sequelize,
    tableName: 'departments',
    timestamps: true,
  }
);
