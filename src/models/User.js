const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const User = sequelize.define('User', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true
      },
      set(value) {
        this.setDataValue('email', value.toLowerCase());
      }
    },
    passwordHash: {
      type: DataTypes.STRING,
      allowNull: false
    },
    role: {
      type: DataTypes.ENUM('admin', 'charity', 'user'),
      allowNull: false
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: true
    },
    address: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  }, {
    tableName: 'AuthUsers'
  });

  User.associate = (models) => {
    User.hasOne(models.CharityProfile, {
      foreignKey: 'userId',
      as: 'charityProfile',
      onDelete: 'CASCADE'
    });
    
    User.hasMany(models.Donation, {
      foreignKey: 'donorId',  // Using existing column name
      as: 'donations',
      onDelete: 'CASCADE'
    });
  };

  return User;
};
