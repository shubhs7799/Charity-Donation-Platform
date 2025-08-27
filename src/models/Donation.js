const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Donation = sequelize.define('Donation', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false
    },
    donorId: {  // Using existing column name
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'AuthUsers',
        key: 'id'
      }
    },
    charityId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'AuthCharityProfiles',
        key: 'id'
      }
    },
    amount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      validate: {
        min: 0.01
      }
    },
    status: {  // Using existing column name instead of paymentStatus
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'completed'
    },
    message: {  // Existing column
      type: DataTypes.TEXT,
      allowNull: true
    }
  });

  Donation.associate = (models) => {
    Donation.belongsTo(models.User, {
      foreignKey: 'donorId',  // Using existing column name
      as: 'user',
      onDelete: 'CASCADE'
    });
    
    Donation.belongsTo(models.CharityProfile, {
      foreignKey: 'charityId',
      as: 'charity',
      onDelete: 'CASCADE'
    });

    Donation.hasMany(models.Payment, {
      foreignKey: 'donationId',
      as: 'payments',
      onDelete: 'CASCADE'
    });
  };

  return Donation;
};
