'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // Add status enum
    await queryInterface.addColumn('AuthCharityProfiles', 'status', {
      type: Sequelize.ENUM('pending', 'approved', 'rejected'),
      allowNull: false,
      defaultValue: 'pending'
    });
    
    // Add projects field
    await queryInterface.addColumn('AuthCharityProfiles', 'projects', {
      type: Sequelize.TEXT,
      allowNull: true
    });
    
    // Add impact report field
    await queryInterface.addColumn('AuthCharityProfiles', 'impactReport', {
      type: Sequelize.TEXT,
      allowNull: true
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('AuthCharityProfiles', 'status');
    await queryInterface.removeColumn('AuthCharityProfiles', 'projects');
    await queryInterface.removeColumn('AuthCharityProfiles', 'impactReport');
  }
};
