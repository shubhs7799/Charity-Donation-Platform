const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const CharityProfile = sequelize.define('CharityProfile', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'AuthUsers',
        key: 'id'
      }
    },
    orgName: {
      type: DataTypes.STRING,
      allowNull: false
    },
    mission: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    location: {
      type: DataTypes.STRING,
      allowNull: true
    },
    goalAmount: {
      type: DataTypes.DECIMAL(15, 2), // Increased from (12,2) to (15,2)
      allowNull: true,
      validate: {
        min: 0,
        max: 999999999999.99 // 999 billion max
      }
    },
    status: {
      type: DataTypes.ENUM('pending', 'approved', 'rejected'),
      allowNull: false,
      defaultValue: 'pending'
    },
    projects: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    impactReport: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    category: {
      type: DataTypes.ENUM('education', 'health', 'environment', 'animals', 'poverty', 'disaster-relief', 'human-rights', 'arts-culture', 'other'),
      allowNull: true,
      defaultValue: 'other'
    }
  }, {
    tableName: 'AuthCharityProfiles'
  });

  CharityProfile.associate = (models) => {
    CharityProfile.belongsTo(models.User, {
      foreignKey: 'userId',
      as: 'user',
      onDelete: 'CASCADE'
    });
    
    CharityProfile.hasMany(models.Donation, {
      foreignKey: 'charityId',
      as: 'donations',
      onDelete: 'CASCADE'
    });
  };

  return CharityProfile;
};
