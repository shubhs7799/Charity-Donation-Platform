const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Payment = sequelize.define('Payment', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false
    },
    orderId: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },
    donationId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'Donations',
        key: 'id'
      }
    },
    userId: {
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
      allowNull: false
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'PENDING'
    },
    paymentSessionId: {
      type: DataTypes.STRING,
      allowNull: true
    },
    cashfreeOrderId: {
      type: DataTypes.STRING,
      allowNull: true
    }
  }, {
    tableName: 'Payments'
  });

  Payment.associate = (models) => {
    Payment.belongsTo(models.User, {
      foreignKey: 'userId',
      as: 'user',
      onDelete: 'CASCADE'
    });
    
    Payment.belongsTo(models.Donation, {
      foreignKey: 'donationId',
      as: 'donation',
      onDelete: 'CASCADE'
    });
    
    Payment.belongsTo(models.CharityProfile, {
      foreignKey: 'charityId',
      as: 'charity',
      onDelete: 'CASCADE'
    });
  };

  return Payment;
};
