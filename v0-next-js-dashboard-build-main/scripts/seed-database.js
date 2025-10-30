/**
 * Production-Ready Database Seeding Script
 * Populates the Garage Payment Manager database with realistic sample data
 */

require('dotenv').config({ path: '.env.local' });
const { Pool } = require('pg');
const bcrypt = require('bcrypt');

// Database configuration
const pool = new Pool({
  host: process.env.POSTGRES_HOST || 'localhost',
  port: parseInt(process.env.POSTGRES_PORT || '5432'),
  database: process.env.POSTGRES_DATABASE || 'garage_payment_db',
  user: process.env.POSTGRES_USER || 'postgres',
  password: process.env.POSTGRES_PASSWORD || 'your_password',
});

// Helper function to generate random dates
function randomDate(start, end) {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

// Helper function to generate transaction ID
function generateTransactionId() {
  return 'TXN-' + Date.now() + '-' + Math.random().toString(36).substring(2, 9).toUpperCase();
}

// Helper function to generate invoice number
function generateInvoiceNumber(index) {
  const year = new Date().getFullYear();
  const month = String(new Date().getMonth() + 1).padStart(2, '0');
  return `INV-${year}${month}-${String(index).padStart(5, '0')}`;
}

async function seedDatabase() {
  const client = await pool.connect();
  
  try {
    console.log('🚀 Starting database seeding...\n');
    
    await client.query('BEGIN');
    
    // ==================== BRANCHES ====================
    console.log('📍 Seeding branches...');
    const branches = [
      { name: 'Dubai Marina', location: 'Dubai Marina, Sheikh Zayed Road, Dubai', capacity: 500, revenue: 125000, active_users: 450 },
      { name: 'Business Bay', location: 'Business Bay, Dubai', capacity: 400, revenue: 98000, active_users: 380 },
      { name: 'Downtown Dubai', location: 'Downtown, Burj Khalifa District, Dubai', capacity: 600, revenue: 142000, active_users: 520 },
      { name: 'Jumeirah Beach', location: 'Jumeirah Beach Road, Dubai', capacity: 350, revenue: 87500, active_users: 320 },
      { name: 'Dubai Mall', location: 'The Dubai Mall, Downtown Dubai', capacity: 800, revenue: 195000, active_users: 680 },
      { name: 'City Walk', location: 'City Walk, Al Wasl, Dubai', capacity: 300, revenue: 72000, active_users: 280 },
      { name: 'JBR Walk', location: 'Jumeirah Beach Residence, Dubai', capacity: 450, revenue: 108000, active_users: 410 },
      { name: 'Dubai Hills', location: 'Dubai Hills Estate, Dubai', capacity: 400, revenue: 96000, active_users: 370 },
    ];
    
    const branchIds = [];
    for (const branch of branches) {
      const result = await client.query(
        `INSERT INTO branches (name, location, capacity, revenue, active_users, status, created_at, updated_at) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8) 
         ON CONFLICT DO NOTHING 
         RETURNING id`,
        [branch.name, branch.location, branch.capacity, branch.revenue, branch.active_users, 'active', new Date(), new Date()]
      );
      if (result.rows.length > 0) {
        branchIds.push(result.rows[0].id);
      }
    }
    
    // Fetch all branch IDs if insertion was skipped
    if (branchIds.length === 0) {
      const existingBranches = await client.query('SELECT id FROM branches ORDER BY id');
      branchIds.push(...existingBranches.rows.map(row => row.id));
    }
    
    console.log(`✅ Seeded ${branches.length} branches (IDs: ${branchIds.join(', ')})\n`);
    
    // ==================== BAND TYPES ====================
    console.log('🎫 Seeding band types...');
    const bandTypes = [
      { name: 'Basic', description: 'Basic access band for entry-level users', price: 50.00 },
      { name: 'Standard', description: 'Standard access with additional features', price: 80.00 },
      { name: 'Premium', description: 'Premium access with priority support', price: 120.00 },
      { name: 'VIP', description: 'VIP access with all features and concierge service', price: 200.00 },
      { name: 'Enterprise', description: 'Enterprise-level access for large organizations', price: 350.00 },
    ];
    
    const bandTypeRecords = [];
    for (const bandType of bandTypes) {
      const result = await client.query(
        `INSERT INTO band_types (name, description, price, status, created_at, updated_at) 
         VALUES ($1, $2, $3, $4, $5, $6) 
         ON CONFLICT DO NOTHING 
         RETURNING id, name, price`,
        [bandType.name, bandType.description, bandType.price, 'active', new Date(), new Date()]
      );
      if (result.rows.length > 0) {
        bandTypeRecords.push(result.rows[0]);
      }
    }
    
    // Fetch all band types if insertion was skipped
    if (bandTypeRecords.length === 0) {
      const existingBandTypes = await client.query('SELECT id, name, price FROM band_types ORDER BY id');
      bandTypeRecords.push(...existingBandTypes.rows);
    }
    
    console.log(`✅ Seeded ${bandTypes.length} band types\n`);
    
    // ==================== USERS ====================
    console.log('👥 Seeding users...');
    
    // Hash passwords
    const adminPassword = await bcrypt.hash('admin123', 12);
    const clientPassword = await bcrypt.hash('client123', 12);
    
    // Admin users
    const adminUsers = [
      { email: 'admin@garage360.com', name: 'Admin User', role: 'admin' },
      { email: 'superadmin@garage360.com', name: 'Super Admin', role: 'admin' },
      { email: 'manager@garage360.com', name: 'Manager', role: 'admin' },
    ];
    
    const adminUserIds = [];
    for (const user of adminUsers) {
      const result = await client.query(
        `INSERT INTO users (email, name, password_hash, role, branch_id, status, created_at, updated_at) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8) 
         ON CONFLICT (email) DO NOTHING 
         RETURNING id`,
        [user.email, user.name, adminPassword, user.role, null, 'active', new Date(), new Date()]
      );
      if (result.rows.length > 0) {
        adminUserIds.push(result.rows[0].id);
      }
    }
    
    // Client users (2-3 per branch)
    const clientNames = [
      'Ahmed Al-Mansoori', 'Sarah Johnson', 'Mohammed Al-Hashimi', 'Emily Chen',
      'Hassan Al-Rashid', 'Lisa Anderson', 'Khalid Al-Mazrouei', 'Nina Patel',
      'Omar Al-Suwaidi', 'Jennifer Williams', 'Rashid Al-Kaabi', 'Sophie Laurent',
      'Abdullah Al-Nuaimi', 'Maria Garcia', 'Saeed Al-Zaabi', 'Anna Schmidt',
      'Majid Al-Ali', 'Elena Petrova', 'Hamdan Al-Dhaheri', 'Victoria Brown',
      'Tariq Al-Shamsi', 'Christina Lee', 'Faisal Al-Qassimi', 'Olivia Taylor',
    ];
    
    const clientUserIds = [];
    let clientIndex = 0;
    
    for (const branchId of branchIds) {
      const usersPerBranch = Math.floor(Math.random() * 2) + 2; // 2-3 users per branch
      
      for (let i = 0; i < usersPerBranch && clientIndex < clientNames.length; i++) {
        const name = clientNames[clientIndex];
        const email = name.toLowerCase().replace(/\s+/g, '.').replace(/[^a-z.]/g, '') + '@example.com';
        
        const result = await client.query(
          `INSERT INTO users (email, name, password_hash, role, branch_id, status, created_at, updated_at) 
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8) 
           ON CONFLICT (email) DO NOTHING 
           RETURNING id`,
          [email, name, clientPassword, 'client', branchId, 'active', new Date(), new Date()]
        );
        
        if (result.rows.length > 0) {
          clientUserIds.push({ id: result.rows[0].id, branchId: branchId, name: name });
        }
        clientIndex++;
      }
    }
    
    console.log(`✅ Seeded ${adminUsers.length} admin users and ${clientUserIds.length} client users\n`);
    console.log(`🔑 Admin login: admin@garage360.com / admin123`);
    console.log(`🔑 Client login example: ahmed.almansoori@example.com / client123\n`);
    
    // ==================== PAYMENTS ====================
    console.log('💳 Seeding payments...');
    
    const paymentStatuses = ['completed', 'completed', 'completed', 'completed', 'pending', 'failed'];
    const paymentMethods = ['card', 'card', 'card', 'cash', 'bank_transfer'];
    const paymentIds = [];
    
    const startDate = new Date('2023-06-01'); // Extended to go back further
    const endDate = new Date();
    
    // Generate more payments for better data visualization
    const totalPayments = 250; // Increased from 120
    
    for (let i = 0; i < totalPayments; i++) {
      const branchId = branchIds[Math.floor(Math.random() * branchIds.length)];
      const bandTypeRecord = bandTypeRecords[Math.floor(Math.random() * bandTypeRecords.length)];
      const status = paymentStatuses[Math.floor(Math.random() * paymentStatuses.length)];
      const paymentMethod = paymentMethods[Math.floor(Math.random() * paymentMethods.length)];
      const customerName = clientNames[Math.floor(Math.random() * clientNames.length)];
      const amount = (bandTypeRecord.price * (Math.floor(Math.random() * 5) + 1)).toFixed(2);
      const transactionId = generateTransactionId();
      const createdAt = randomDate(startDate, endDate);
      
      // Get branch name
      const branchResult = await client.query('SELECT name FROM branches WHERE id = $1', [branchId]);
      const branchName = branchResult.rows[0].name;
      
      const result = await client.query(
        `INSERT INTO payments (customer_name, amount, band_type, band_type_id, branch_id, branch_name, status, payment_method, transaction_id, created_at, updated_at) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) 
         RETURNING id`,
        [customerName, amount, bandTypeRecord.name, bandTypeRecord.id, branchId, branchName, status, paymentMethod, transactionId, createdAt, createdAt]
      );
      
      paymentIds.push({ id: result.rows[0].id, branchId, amount, status, createdAt });
    }
    
    console.log(`✅ Seeded ${totalPayments} payments\n`);
    
    // ==================== INVOICES ====================
    console.log('📄 Seeding invoices...');
    
    // Get the current max invoice number to avoid duplicates
    const maxInvoiceResult = await client.query(`
      SELECT invoice_number FROM invoices 
      ORDER BY invoice_number DESC 
      LIMIT 1
    `);
    
    let startingIndex = 1;
    if (maxInvoiceResult.rows.length > 0) {
      const lastInvoiceNumber = maxInvoiceResult.rows[0].invoice_number;
      const match = lastInvoiceNumber.match(/INV-\d{6}-(\d{5})/);
      if (match) {
        startingIndex = parseInt(match[1]) + 1;
      }
    }
    
    const invoiceStatuses = ['paid', 'paid', 'paid', 'pending', 'overdue'];
    let invoiceCount = 0;
    
    for (let i = 0; i < paymentIds.length; i++) {
      const payment = paymentIds[i];
      const status = payment.status === 'completed' ? 'paid' : invoiceStatuses[Math.floor(Math.random() * invoiceStatuses.length)];
      const invoiceNumber = generateInvoiceNumber(startingIndex + i);
      const issuedDate = new Date(payment.createdAt);
      const dueDate = new Date(issuedDate);
      dueDate.setDate(dueDate.getDate() + 30); // 30 days from issued date
      
      // Get customer name from payment
      const paymentResult = await client.query('SELECT customer_name FROM payments WHERE id = $1', [payment.id]);
      const customerName = paymentResult.rows[0].customer_name;
      
      const result = await client.query(
        `INSERT INTO invoices (invoice_number, payment_id, customer_name, amount, status, due_date, issued_date, branch_id, created_at, updated_at) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
         ON CONFLICT (invoice_number) DO NOTHING
         RETURNING id`,
        [invoiceNumber, payment.id, customerName, payment.amount, status, dueDate, issuedDate, payment.branchId, issuedDate, issuedDate]
      );
      
      if (result.rows.length > 0) {
        invoiceCount++;
      }
    }
    
    console.log(`✅ Seeded ${invoiceCount} new invoices (${paymentIds.length} payments processed)\n`);
    
    // ==================== PAYMENT HISTORY ====================
    console.log('📊 Seeding payment history...');
    
    // Check if payment_history table exists
    const paymentHistoryCheck = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'payment_history'
      );
    `);
    
    let historyCount = 0;
    if (!paymentHistoryCheck.rows[0].exists) {
      console.log('⚠️  payment_history table does not exist - skipping payment history seeding');
      console.log('   Run "npm run db:payment-history" to create the table\n');
    } else {
      for (const payment of paymentIds) {
      const gatewayNames = ['Stripe', 'PayPal', 'Square', 'Network International'];
      const gatewayName = gatewayNames[Math.floor(Math.random() * gatewayNames.length)];
      
      // Initial payment creation
      await client.query(
        `INSERT INTO payment_history (
          payment_id, user_id, branch_id, previous_status, current_status, 
          status_change_reason, amount, currency, payment_method, gateway_name, 
          gateway_transaction_id, gateway_response_code, gateway_response_message,
          processing_time_ms, retry_count, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)`,
        [
          payment.id, null, payment.branchId, null, 'pending',
          'Payment initiated', payment.amount, 'AED', 'card', gatewayName,
          generateTransactionId(), '100', 'Payment initiated successfully',
          Math.floor(Math.random() * 2000) + 500, 0, payment.createdAt, payment.createdAt
        ]
      );
      historyCount++;
      
      // Status change to current status
      if (payment.status !== 'pending') {
        const statusDate = new Date(payment.createdAt);
        statusDate.setMinutes(statusDate.getMinutes() + Math.floor(Math.random() * 30) + 5);
        
        const responseCode = payment.status === 'completed' ? '200' : '400';
        const responseMessage = payment.status === 'completed' 
          ? 'Payment processed successfully' 
          : 'Payment failed - insufficient funds';
        
        await client.query(
          `INSERT INTO payment_history (
            payment_id, user_id, branch_id, previous_status, current_status, 
            status_change_reason, amount, currency, payment_method, gateway_name, 
            gateway_transaction_id, gateway_response_code, gateway_response_message,
            processing_time_ms, retry_count, failure_reason, created_at, updated_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)`,
          [
            payment.id, null, payment.branchId, 'pending', payment.status,
            payment.status === 'completed' ? 'Payment completed' : 'Payment failed',
            payment.amount, 'AED', 'card', gatewayName,
            generateTransactionId(), responseCode, responseMessage,
            Math.floor(Math.random() * 3000) + 1000, payment.status === 'failed' ? 1 : 0,
            payment.status === 'failed' ? 'Insufficient funds' : null,
            statusDate, statusDate
          ]
        );
        historyCount++;
      }
    }
      
      console.log(`✅ Seeded ${historyCount} payment history records\n`);
    }
    
    // ==================== USER BAND CONFIGS ====================
    console.log('🎯 Seeding user band configurations...');
    
    const userBandData = [
      { bandId: 'band1', bandName: 'Band 1', reservedSeats: 5, pricePerSeat: 100.00 },
      { bandId: 'band2', bandName: 'Band 2', reservedSeats: 10, pricePerSeat: 85.00 },
      { bandId: 'band3', bandName: 'Band 3', reservedSeats: 15, pricePerSeat: 90.00 },
      { bandId: 'band4', bandName: 'Band 4', reservedSeats: 20, pricePerSeat: 95.00 },
    ];
    
    let bandConfigCount = 0;
    for (const clientUser of clientUserIds) {
      // Each user gets 2-3 random bands
      const numBands = Math.floor(Math.random() * 2) + 2;
      const shuffled = [...userBandData].sort(() => 0.5 - Math.random());
      const selectedBands = shuffled.slice(0, numBands);
      
      for (const band of selectedBands) {
        await client.query(
          `INSERT INTO user_band_config (user_id, band_id, band_name, reserved_seats, price_per_seat, is_selected, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
           ON CONFLICT (user_id, band_id) DO NOTHING`,
          [clientUser.id, band.bandId, band.bandName, band.reservedSeats, band.pricePerSeat, true, new Date(), new Date()]
        );
        bandConfigCount++;
      }
    }
    
    console.log(`✅ Seeded ${bandConfigCount} user band configurations\n`);
    
    // ==================== USER BILLING CONFIGS ====================
    console.log('💰 Seeding user billing configurations...');
    
    let billingConfigCount = 0;
    for (const clientUser of clientUserIds) {
      const individualUsers = Math.floor(Math.random() * 10) + 5;
      const additionalBranches = Math.floor(Math.random() * 3);
      const billingType = Math.random() > 0.3 ? 'monthly' : 'annual';
      
      // Calculate total cost (simplified)
      const totalCost = (individualUsers * 45) + (additionalBranches * 200);
      
      await client.query(
        `INSERT INTO user_billing_config (user_id, individual_users, additional_branches, billing_type, total_cost, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (user_id) DO NOTHING`,
        [clientUser.id, individualUsers, additionalBranches, billingType, totalCost, new Date(), new Date()]
      );
      billingConfigCount++;
    }
    
    console.log(`✅ Seeded ${billingConfigCount} user billing configurations\n`);
    
    // ==================== BRANCH BAND CONFIGS ====================
    console.log('🏢 Seeding branch band configurations...');
    
    const branchBandData = [
      { bandId: 1, bandName: 'Band 1', seats: 100, costPerSeat: 100.00 },
      { bandId: 2, bandName: 'Band 2', seats: 80, costPerSeat: 85.00 },
      { bandId: 3, bandName: 'Band 3', seats: 150, costPerSeat: 90.00 },
      { bandId: 4, bandName: 'Band 4', seats: 200, costPerSeat: 95.00 },
    ];
    
    let branchBandConfigCount = 0;
    for (const branchId of branchIds) {
      // Each branch gets 2-3 bands
      const numBands = Math.floor(Math.random() * 2) + 2;
      const shuffled = [...branchBandData].sort(() => 0.5 - Math.random());
      const selectedBands = shuffled.slice(0, numBands);
      
      for (const band of selectedBands) {
        await client.query(
          `INSERT INTO branch_band_config (branch_id, band_id, band_name, seats, cost_per_seat, is_selected, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
           ON CONFLICT (branch_id, band_id) DO NOTHING`,
          [branchId, band.bandId, band.bandName, band.seats, band.costPerSeat, true, new Date(), new Date()]
        );
        branchBandConfigCount++;
      }
      
      // Add additional users config for each branch
      await client.query(
        `INSERT INTO branch_additional_users (branch_id, additional_users_count, cost_per_user, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (branch_id) DO NOTHING`,
        [branchId, Math.floor(Math.random() * 20) + 5, 45.00, new Date(), new Date()]
      );
    }
    
    console.log(`✅ Seeded ${branchBandConfigCount} branch band configurations\n`);
    
    // ==================== PAYMENT AUDIT LOG ====================
    console.log('📝 Seeding payment audit logs...');
    
    // Check if payment_audit_log table exists
    const auditLogCheck = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'payment_audit_log'
      );
    `);
    
    let auditLogCount = 0;
    if (!auditLogCheck.rows[0].exists) {
      console.log('⚠️  payment_audit_log table does not exist - skipping audit log seeding');
      console.log('   Run "npm run db:payment-history" to create the table\n');
    } else {
      const auditActions = ['created', 'updated', 'viewed', 'refunded'];
      
      // Add 2-3 audit entries for random payments
      const samplePayments = paymentIds.slice(0, 30);
      
      for (const payment of samplePayments) {
        const numEntries = Math.floor(Math.random() * 3) + 1;
        
        for (let i = 0; i < numEntries; i++) {
          const action = auditActions[Math.floor(Math.random() * auditActions.length)];
          const auditDate = new Date(payment.createdAt);
          auditDate.setHours(auditDate.getHours() + i + 1);
          
          await client.query(
            `INSERT INTO payment_audit_log (
              payment_id, action, performed_by, old_values, new_values, reason, created_at
            ) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
            [
              payment.id,
              action,
              adminUserIds[0], // First admin user
              JSON.stringify({ status: 'pending' }),
              JSON.stringify({ status: payment.status }),
              `Payment ${action} by system administrator`,
              auditDate
            ]
          );
          auditLogCount++;
        }
      }
      
      console.log(`✅ Seeded ${auditLogCount} payment audit log entries\n`);
    }
    
    await client.query('COMMIT');
    
    console.log('\n✨ Database seeding completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`   - ${branches.length} branches`);
    console.log(`   - ${bandTypes.length} band types`);
    console.log(`   - ${adminUsers.length} admin users`);
    console.log(`   - ${clientUserIds.length} client users`);
    console.log(`   - ${totalPayments} payments`);
    console.log(`   - ${invoiceCount} new invoices`);
    console.log(`   - ${historyCount} payment history records`);
    console.log(`   - ${bandConfigCount} user band configurations`);
    console.log(`   - ${billingConfigCount} user billing configurations`);
    console.log(`   - ${branchBandConfigCount} branch band configurations`);
    console.log(`   - ${auditLogCount} audit log entries`);
    console.log('\n🔐 Login Credentials:');
    console.log('   Admin: admin@garage360.com / admin123');
    console.log('   Client: ahmed.almansoori@example.com / client123\n');
    
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Error seeding database:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

// Run the seeding
seedDatabase()
  .then(() => {
    console.log('✅ Seeding process completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Seeding process failed:', error);
    process.exit(1);
  });

