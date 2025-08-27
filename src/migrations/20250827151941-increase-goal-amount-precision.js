'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // Increase goalAmount precision from DECIMAL(12,2) to DECIMAL(15,2)
    // This allows values up to 999,999,999,999,999.99 (999 trillion)
    await queryInterface.changeColumn('AuthCharityProfiles', 'goalAmount', {
      type: Sequelize.DECIMAL(15, 2),
      allowNull: true
    });
  },

  async down(queryInterface, Sequelize) {
    // Revert back to original precision
    await queryInterface.changeColumn('AuthCharityProfiles', 'goalAmount', {
      type: Sequelize.DECIMAL(12, 2),
      allowNull: true
    });
  }
};
