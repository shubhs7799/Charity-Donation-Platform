'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('AuthCharityProfiles', 'category', {
      type: Sequelize.ENUM('education', 'health', 'environment', 'animals', 'poverty', 'disaster-relief', 'human-rights', 'arts-culture', 'other'),
      allowNull: true,
      defaultValue: 'other'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('AuthCharityProfiles', 'category');
  }
};
