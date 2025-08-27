# 🗄️ Database Design Documentation

## Overview

This document provides a comprehensive analysis of the database design for the Charity Donation Platform. The system uses **PostgreSQL** as the primary database with **Sequelize ORM** for data modeling and relationships.

## 🏗️ Database Architecture

### Technology Stack
- **Database:** PostgreSQL
- **ORM:** Sequelize
- **Migration System:** Sequelize CLI
- **Primary Keys:** UUID (Universal Unique Identifier)
- **Relationships:** Foreign Key Constraints with CASCADE operations

## 📊 Entity Relationship Diagram (ERD)

```
┌─────────────────┐       ┌──────────────────────┐       ┌─────────────────┐
│      User       │       │   CharityProfile     │       │    Donation     │
│                 │       │                      │       │                 │
│ • id (PK)       │◄──────┤ • id (PK)            │◄──────┤ • id (PK)       │
│ • name          │ 1:1   │ • userId (FK)        │ 1:M   │ • donorId (FK)  │
│ • email         │       │ • orgName            │       │ • charityId (FK)│
│ • passwordHash  │       │ • mission            │       │ • amount        │
│ • role          │       │ • location           │       │ • status        │
│ • phone         │       │ • goalAmount         │       │ • message       │
│ • address       │       │ • status             │       │ • createdAt     │
│ • createdAt     │       │ • projects           │       │ • updatedAt     │
│ • updatedAt     │       │ • impactReport       │       └─────────────────┘
└─────────────────┘       │ • category           │                │
         │                │ • createdAt          │                │
         │                │ • updatedAt          │                │
         │                └──────────────────────┘                │
         │                                                        │
         │                ┌─────────────────────────────────────────┘
         │                │
         │                ▼
         │        ┌─────────────────┐
         └────────┤    Payment      │
            1:M   │                 │
                  │ • id (PK)       │
                  │ • orderId       │
                  │ • donationId(FK)│
                  │ • userId (FK)   │
                  │ • charityId(FK) │
                  │ • amount        │
                  │ • status        │
                  │ • paymentSessionId│
                  │ • cashfreeOrderId│
                  │ • createdAt     │
                  │ • updatedAt     │
                  └─────────────────┘
```

## 📋 Table Specifications

### 1. AuthUsers Table

**Purpose:** Stores all user accounts (Admin, Charity, Donor)

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY, NOT NULL | Unique identifier |
| `name` | VARCHAR | NOT NULL | Full name of user |
| `email` | VARCHAR | NOT NULL, UNIQUE | Email address (lowercase) |
| `passwordHash` | VARCHAR | NOT NULL | Bcrypt hashed password |
| `role` | ENUM | NOT NULL | 'admin', 'charity', 'user' |
| `phone` | VARCHAR | NULL | Phone number (optional) |
| `address` | TEXT | NULL | Address (optional) |
| `createdAt` | TIMESTAMP | NOT NULL | Record creation time |
| `updatedAt` | TIMESTAMP | NOT NULL | Last update time |

**Indexes:**
- Primary Key: `id`
- Unique Index: `email`

**Validations:**
- Email format validation
- Email automatically converted to lowercase
- Role restricted to enum values

**Sample Data:**
```sql
INSERT INTO "AuthUsers" VALUES 
('550e8400-e29b-41d4-a716-446655440000', 'John Doe', 'john@example.com', '$2b$10$...', 'user', '+1234567890', '123 Main St', NOW(), NOW()),
('550e8400-e29b-41d4-a716-446655440001', 'Help Foundation', 'help@foundation.org', '$2b$10$...', 'charity', '+1987654321', '456 Charity Ave', NOW(), NOW());
```

### 2. AuthCharityProfiles Table

**Purpose:** Extended profile information for charity organizations

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY, NOT NULL | Unique identifier |
| `userId` | UUID | NOT NULL, FK → AuthUsers.id | Reference to user account |
| `orgName` | VARCHAR | NOT NULL | Organization name |
| `mission` | TEXT | NULL | Mission statement |
| `location` | VARCHAR | NULL | Organization location |
| `goalAmount` | DECIMAL(12,2) | NULL | Fundraising goal |
| `status` | ENUM | NOT NULL, DEFAULT 'pending' | 'pending', 'approved', 'rejected' |
| `projects` | TEXT | NULL | Current projects description |
| `impactReport` | TEXT | NULL | Impact and achievements |
| `category` | ENUM | NULL, DEFAULT 'other' | Organization category |
| `createdAt` | TIMESTAMP | NOT NULL | Record creation time |
| `updatedAt` | TIMESTAMP | NOT NULL | Last update time |

**Relationships:**
- `userId` → `AuthUsers.id` (1:1, CASCADE DELETE)

**Category Enum Values:**
- 'education'
- 'health'
- 'environment'
- 'animals'
- 'poverty'
- 'disaster-relief'
- 'human-rights'
- 'arts-culture'
- 'other'

**Sample Data:**
```sql
INSERT INTO "AuthCharityProfiles" VALUES 
('660e8400-e29b-41d4-a716-446655440000', '550e8400-e29b-41d4-a716-446655440001', 'Children Education Fund', 'Providing education to underprivileged children', 'New York', 100000.00, 'approved', 'School building project', 'Helped 500+ children', 'education', NOW(), NOW());
```

### 3. Donations Table

**Purpose:** Records all donation transactions

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY, NOT NULL | Unique identifier |
| `donorId` | UUID | NOT NULL, FK → AuthUsers.id | Reference to donor |
| `charityId` | UUID | NOT NULL, FK → AuthCharityProfiles.id | Reference to charity |
| `amount` | DECIMAL(12,2) | NOT NULL, MIN 0.01 | Donation amount |
| `status` | VARCHAR | NOT NULL, DEFAULT 'completed' | Donation status |
| `message` | TEXT | NULL | Optional message from donor |
| `createdAt` | TIMESTAMP | NOT NULL | Donation timestamp |
| `updatedAt` | TIMESTAMP | NOT NULL | Last update time |

**Relationships:**
- `donorId` → `AuthUsers.id` (M:1, CASCADE DELETE)
- `charityId` → `AuthCharityProfiles.id` (M:1, CASCADE DELETE)

**Status Values:**
- 'pending' - Donation created, payment not completed
- 'completed' - Payment successful
- 'failed' - Payment failed
- 'cancelled' - Donation cancelled

**Sample Data:**
```sql
INSERT INTO "Donations" VALUES 
('770e8400-e29b-41d4-a716-446655440000', '550e8400-e29b-41d4-a716-446655440000', '660e8400-e29b-41d4-a716-446655440000', 50.00, 'completed', 'Keep up the great work!', NOW(), NOW());
```

### 4. Payments Table

**Purpose:** Tracks payment processing details and integration with Cashfree

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY, NOT NULL | Unique identifier |
| `orderId` | VARCHAR | NOT NULL, UNIQUE | Unique order identifier |
| `donationId` | UUID | NOT NULL, FK → Donations.id | Reference to donation |
| `userId` | UUID | NOT NULL, FK → AuthUsers.id | Reference to user |
| `charityId` | UUID | NOT NULL, FK → AuthCharityProfiles.id | Reference to charity |
| `amount` | DECIMAL(12,2) | NOT NULL | Payment amount |
| `status` | VARCHAR | NOT NULL, DEFAULT 'PENDING' | Payment status |
| `paymentSessionId` | VARCHAR | NULL | Cashfree session ID |
| `cashfreeOrderId` | VARCHAR | NULL | Cashfree order ID |
| `createdAt` | TIMESTAMP | NOT NULL | Payment creation time |
| `updatedAt` | TIMESTAMP | NOT NULL | Last update time |

**Relationships:**
- `donationId` → `Donations.id` (M:1, CASCADE DELETE)
- `userId` → `AuthUsers.id` (M:1, CASCADE DELETE)
- `charityId` → `AuthCharityProfiles.id` (M:1, CASCADE DELETE)

**Status Values:**
- 'PENDING' - Payment initiated
- 'SUCCESS' - Payment completed successfully
- 'FAILED' - Payment failed
- 'CANCELLED' - Payment cancelled

**Sample Data:**
```sql
INSERT INTO "Payments" VALUES 
('880e8400-e29b-41d4-a716-446655440000', 'donation_550e8400_1756288000_abc123', '770e8400-e29b-41d4-a716-446655440000', '550e8400-e29b-41d4-a716-446655440000', '660e8400-e29b-41d4-a716-446655440000', 50.00, 'SUCCESS', 'session_123', 'cf_order_456', NOW(), NOW());
```

## 🔗 Relationships and Associations

### 1. User → CharityProfile (1:1)
```javascript
User.hasOne(CharityProfile, {
  foreignKey: 'userId',
  as: 'charityProfile',
  onDelete: 'CASCADE'
});

CharityProfile.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user',
  onDelete: 'CASCADE'
});
```

**Business Logic:**
- Each user can have at most one charity profile
- When user is deleted, charity profile is automatically deleted
- Only users with role 'charity' should have charity profiles

### 2. User → Donations (1:M)
```javascript
User.hasMany(Donation, {
  foreignKey: 'donorId',
  as: 'donations',
  onDelete: 'CASCADE'
});

Donation.belongsTo(User, {
  foreignKey: 'donorId',
  as: 'user',
  onDelete: 'CASCADE'
});
```

**Business Logic:**
- Each user can make multiple donations
- When user is deleted, all their donations are deleted
- Maintains donation history per user

### 3. CharityProfile → Donations (1:M)
```javascript
CharityProfile.hasMany(Donation, {
  foreignKey: 'charityId',
  as: 'donations',
  onDelete: 'CASCADE'
});

Donation.belongsTo(CharityProfile, {
  foreignKey: 'charityId',
  as: 'charity',
  onDelete: 'CASCADE'
});
```

**Business Logic:**
- Each charity can receive multiple donations
- When charity is deleted, all received donations are deleted
- Tracks total donations per charity

### 4. Donation → Payments (1:M)
```javascript
Donation.hasMany(Payment, {
  foreignKey: 'donationId',
  as: 'payments',
  onDelete: 'CASCADE'
});

Payment.belongsTo(Donation, {
  foreignKey: 'donationId',
  as: 'donation',
  onDelete: 'CASCADE'
});
```

**Business Logic:**
- Each donation can have multiple payment attempts
- Payment records track processing history
- When donation is deleted, all payment records are deleted

### 5. User → Payments (1:M)
```javascript
Payment.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user',
  onDelete: 'CASCADE'
});
```

**Business Logic:**
- Links payments to the user who made them
- Enables user payment history tracking

### 6. CharityProfile → Payments (1:M)
```javascript
Payment.belongsTo(CharityProfile, {
  foreignKey: 'charityId',
  as: 'charity',
  onDelete: 'CASCADE'
});
```

**Business Logic:**
- Links payments to receiving charity
- Enables charity revenue tracking

## 🔒 Data Integrity and Constraints

### Primary Key Strategy
- **UUID v4** used for all primary keys
- Provides globally unique identifiers
- Better for distributed systems and security
- No sequential patterns that could be exploited

### Foreign Key Constraints
- All relationships enforced at database level
- CASCADE DELETE ensures referential integrity
- Prevents orphaned records

### Data Validation
```javascript
// Email validation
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
}

// Amount validation
amount: {
  type: DataTypes.DECIMAL(12, 2),
  allowNull: false,
  validate: {
    min: 0.01
  }
}

// Enum validation
role: {
  type: DataTypes.ENUM('admin', 'charity', 'user'),
  allowNull: false
}
```

### Unique Constraints
- `AuthUsers.email` - Prevents duplicate accounts
- `Payments.orderId` - Ensures unique payment orders

## 📈 Indexing Strategy

### Automatic Indexes
- Primary keys (UUID) automatically indexed
- Unique constraints automatically indexed
- Foreign keys automatically indexed by PostgreSQL

### Recommended Additional Indexes
```sql
-- Performance optimization for common queries
CREATE INDEX idx_donations_charity_status ON "Donations" ("charityId", "status");
CREATE INDEX idx_donations_donor_created ON "Donations" ("donorId", "createdAt");
CREATE INDEX idx_payments_status_created ON "Payments" ("status", "createdAt");
CREATE INDEX idx_charity_profiles_status ON "AuthCharityProfiles" ("status");
```

## 🔄 Migration History

### Migration Sequence
1. `20250824090118-create-auth-users.js` - Base user table
2. `20250824090131-create-auth-charity-profiles.js` - Charity profiles
3. `20250824092224-extend-user-model.js` - Add phone/address to users
4. `20250824092236-extend-charity-profile-model.js` - Add projects/impact fields
5. `20250824092250-create-donation-model.js` - Donation tracking
6. `20250824100650-add-category-to-charity-profile.js` - Charity categories
7. `20250827072920-create-payments.js` - Payment processing

### Migration Best Practices
- Sequential timestamps ensure proper order
- Each migration is reversible
- Foreign key constraints added after table creation
- Enum values can be extended in future migrations

## 📊 Data Flow and Business Logic

### User Registration Flow
```
1. User submits registration form
2. Password is hashed using bcrypt
3. User record created in AuthUsers table
4. If role='charity', CharityProfile record created
5. Email verification sent (optional)
```

### Donation Flow
```
1. User selects charity and amount
2. Donation record created (status='pending')
3. Payment record created (status='PENDING')
4. Cashfree payment session initiated
5. User completes payment
6. Webhook updates payment status
7. Donation status updated to match payment
8. Email confirmation sent
```

### Charity Approval Flow
```
1. Charity registers (status='pending')
2. Admin reviews charity profile
3. Admin approves/rejects charity
4. CharityProfile.status updated
5. Email notification sent to charity
6. Approved charities appear in donation list
```

## 🔍 Query Patterns and Performance

### Common Query Patterns

#### Get User with Charity Profile
```javascript
const user = await User.findByPk(userId, {
  include: [{
    model: CharityProfile,
    as: 'charityProfile'
  }]
});
```

#### Get Charity with Donations
```javascript
const charity = await CharityProfile.findByPk(charityId, {
  include: [{
    model: Donation,
    as: 'donations',
    include: [{
      model: User,
      as: 'user',
      attributes: ['name', 'email']
    }]
  }]
});
```

#### Get User Donation History
```javascript
const donations = await Donation.findAll({
  where: { donorId: userId },
  include: [{
    model: CharityProfile,
    as: 'charity',
    attributes: ['orgName', 'category']
  }],
  order: [['createdAt', 'DESC']]
});
```

#### Payment Status Tracking
```javascript
const payment = await Payment.findOne({
  where: { orderId: orderId },
  include: [
    { model: Donation, as: 'donation' },
    { model: User, as: 'user' },
    { model: CharityProfile, as: 'charity' }
  ]
});
```

### Performance Considerations
- Use `attributes` to limit selected fields
- Include only necessary relationships
- Add `limit` and `offset` for pagination
- Use `order` for consistent sorting
- Consider database indexes for frequent queries

## 🛡️ Security Considerations

### Password Security
- Passwords stored as bcrypt hashes
- Salt rounds: 10 (configurable)
- Original passwords never stored

### Data Privacy
- Email addresses stored in lowercase
- Phone and address fields optional
- User data deletion cascades properly

### Financial Data Protection
- Decimal precision for monetary amounts (12,2)
- Payment status tracking for audit trails
- Transaction-based operations for consistency

### Access Control
- Role-based permissions (admin, charity, user)
- Foreign key constraints prevent unauthorized access
- UUID primary keys prevent enumeration attacks

## 📋 Database Maintenance

### Backup Strategy
```bash
# Daily backup
pg_dump charity_donation_platform > backup_$(date +%Y%m%d).sql

# Restore
psql charity_donation_platform < backup_20250827.sql
```

### Monitoring Queries
```sql
-- Check table sizes
SELECT schemaname,tablename,attname,n_distinct,correlation 
FROM pg_stats 
WHERE schemaname = 'public';

-- Monitor slow queries
SELECT query, mean_time, calls 
FROM pg_stat_statements 
ORDER BY mean_time DESC 
LIMIT 10;

-- Check index usage
SELECT schemaname,tablename,attname,n_distinct,correlation 
FROM pg_stats 
WHERE tablename IN ('AuthUsers', 'Donations', 'Payments');
```

### Cleanup Operations
```sql
-- Remove old pending payments (older than 24 hours)
DELETE FROM "Payments" 
WHERE status = 'PENDING' 
AND "createdAt" < NOW() - INTERVAL '24 hours';

-- Archive old completed donations (optional)
-- Move to archive table for historical data
```

## 🚀 Scalability Considerations

### Horizontal Scaling
- UUID primary keys support distributed systems
- No auto-increment dependencies
- Stateless application design

### Vertical Scaling
- Proper indexing for query performance
- Connection pooling for database connections
- Read replicas for reporting queries

### Data Archiving
- Consider archiving old donations/payments
- Implement soft deletes for audit requirements
- Partition large tables by date if needed

## 📊 Analytics and Reporting

### Key Metrics Tables
The current schema supports analytics for:
- Total donations per charity
- User donation patterns
- Payment success rates
- Charity approval rates
- Revenue tracking over time

### Reporting Queries
```sql
-- Monthly donation summary
SELECT 
  DATE_TRUNC('month', "createdAt") as month,
  COUNT(*) as donation_count,
  SUM(amount) as total_amount
FROM "Donations" 
WHERE status = 'completed'
GROUP BY DATE_TRUNC('month', "createdAt")
ORDER BY month;

-- Top performing charities
SELECT 
  cp."orgName",
  COUNT(d.id) as donation_count,
  SUM(d.amount) as total_raised
FROM "AuthCharityProfiles" cp
LEFT JOIN "Donations" d ON cp.id = d."charityId"
WHERE d.status = 'completed'
GROUP BY cp.id, cp."orgName"
ORDER BY total_raised DESC;
```

## 🏆 Conclusion

The Charity Donation Platform database design implements:

- ✅ **Normalized Structure** - Eliminates data redundancy
- ✅ **Referential Integrity** - Foreign key constraints ensure data consistency
- ✅ **Scalable Architecture** - UUID keys and proper indexing
- ✅ **Security Best Practices** - Password hashing and role-based access
- ✅ **Financial Data Accuracy** - Decimal precision and transaction support
- ✅ **Audit Trail** - Complete payment and donation history
- ✅ **Flexible Design** - Extensible for future requirements

The design supports the core business requirements while maintaining data integrity, security, and performance for a production charity donation platform.

## 📚 References

- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Sequelize ORM Documentation](https://sequelize.org/docs/v6/)
- [Database Design Best Practices](https://www.postgresql.org/docs/current/ddl.html)
- [UUID Best Practices](https://www.postgresql.org/docs/current/datatype-uuid.html)
