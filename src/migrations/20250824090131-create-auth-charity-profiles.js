'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('AuthCharityProfiles', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false
      },
      userId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'AuthUsers',
          key: 'id'
        },
        onDelete: 'CASCADE'
      },
      orgName: {
        type: Sequelize.STRING,
        allowNull: false
      },
      mission: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      location: {
        type: Sequelize.STRING,
        allowNull: true
      },
      goalAmount: {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: true
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });

    // Add index on userId for faster lookups
    await queryInterface.addIndex('AuthCharityProfiles', ['userId']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('AuthCharityProfiles');
  }
};
