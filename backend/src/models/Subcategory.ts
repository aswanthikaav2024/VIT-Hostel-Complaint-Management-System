import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database.js';

export interface SubcategoryAttributes {
  id: number;
  categoryId: number;
  name: string;
  isActive: boolean;
}

export interface SubcategoryCreationAttributes extends Optional<SubcategoryAttributes, 'id' | 'isActive'> {}

export class Subcategory extends Model<SubcategoryAttributes, SubcategoryCreationAttributes> implements SubcategoryAttributes {
  public id!: number;
  public categoryId!: number;
  public name!: string;
  public isActive!: boolean;
}

Subcategory.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    categoryId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'categories',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
  },
  {
    sequelize,
    tableName: 'subcategories',
    timestamps: true,
  }
);
