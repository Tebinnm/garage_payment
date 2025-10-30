const { query } = require('../lib/db');

async function setupDatabase() {
  try {
    console.log('🚀 Setting up database for payment history...\n');
    
    // Check if payments table exists and has data
    console.log('1. Checking payments table...');
    try {
      const paymentsResult = await query('SELECT COUNT(*) as count FROM payments');
      const paymentCount = parseInt(paymentsResult.rows[0].count);
      console.log(`   ✅ Payments table exists with ${paymentCount} records`);
      
      if (paymentCount === 0) {
        console.log('   ⚠️  Payments table is empty. Adding sample data...');
        
        // Add sample payment data
        const samplePayments = [
          {
            customer_name: 'Ahmed Al-Rashid',
            amount: 1500.00,
            status: 'completed',
            payment_method: 'stripe',
            transaction_id: 'txn_' + Date.now() + '_001',
            branch_id: 1,
            user_id: 1
          },
          {
            customer_name: 'Sarah Johnson',
            amount: 2200.00,
            status: 'completed',
            payment_method: 'bank_transfer',
            transaction_id: 'txn_' + Date.now() + '_002',
            branch_id: 2,
            user_id: 1
          },
          {
            customer_name: 'Mohammed Hassan',
            amount: 850.00,
            status: 'pending',
            payment_method: 'apple_pay',
            transaction_id: 'txn_' + Date.now() + '_003',
            branch_id: 3,
            user_id: 1
          }
        ];
        
        for (const payment of samplePayments) {
          await query(`
            INSERT INTO payments (customer_name, amount, status, payment_method, transaction_id, branch_id, user_id, created_at, updated_at)
            VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
          `, [
            payment.customer_name,
            payment.amount,
            payment.status,
            payment.payment_method,
            payment.transaction_id,
            payment.branch_id,
            payment.user_id
          ]);
        }
        
        console.log('   ✅ Added sample payment data');
      }
    } catch (error) {
      console.log('   ❌ Payments table does not exist or is not accessible');
      console.log('   Error:', error.message);
      console.log('   Please ensure the database is properly set up with the required tables.');
      return false;
    }
    
    // Check branches table
    console.log('\n2. Checking branches table...');
    try {
      const branchesResult = await query('SELECT COUNT(*) as count FROM branches');
      const branchCount = parseInt(branchesResult.rows[0].count);
      console.log(`   ✅ Branches table exists with ${branchCount} records`);
      
      if (branchCount === 0) {
        console.log('   ⚠️  Branches table is empty. Adding sample data...');
        
        const sampleBranches = [
          { name: 'Dubai Main Branch', location: 'Dubai, UAE' },
          { name: 'Abu Dhabi Branch', location: 'Abu Dhabi, UAE' },
          { name: 'Sharjah Branch', location: 'Sharjah, UAE' }
        ];
        
        for (const branch of sampleBranches) {
          await query(`
            INSERT INTO branches (name, location, created_at, updated_at)
            VALUES ($1, $2, NOW(), NOW())
          `, [branch.name, branch.location]);
        }
        
        console.log('   ✅ Added sample branch data');
      }
    } catch (error) {
      console.log('   ❌ Branches table does not exist or is not accessible');
      console.log('   Error:', error.message);
      return false;
    }
    
    // Check users table
    console.log('\n3. Checking users table...');
    try {
      const usersResult = await query('SELECT COUNT(*) as count FROM users');
      const userCount = parseInt(usersResult.rows[0].count);
      console.log(`   ✅ Users table exists with ${userCount} records`);
      
      if (userCount === 0) {
        console.log('   ⚠️  Users table is empty. Adding sample data...');
        
        const sampleUsers = [
          { name: 'Admin User', email: 'admin@garage360.com', role: 'admin' },
          { name: 'Client User', email: 'client@garage360.com', role: 'client' }
        ];
        
        for (const user of sampleUsers) {
          await query(`
            INSERT INTO users (name, email, role, created_at, updated_at)
            VALUES ($1, $2, $3, NOW(), NOW())
          `, [user.name, user.email, user.role]);
        }
        
        console.log('   ✅ Added sample user data');
      }
    } catch (error) {
      console.log('   ❌ Users table does not exist or is not accessible');
      console.log('   Error:', error.message);
      return false;
    }
    
    // Test payment history query
    console.log('\n4. Testing payment history query...');
    try {
      const historyResult = await query(`
        SELECT 
          p.id,
          p.id as "paymentId",
          p.user_id as "userId",
          p.branch_id as "branchId",
          p.status as "currentStatus",
          p.amount,
          p.payment_method as "paymentMethod",
          p.customer_name as "customerName",
          b.name as "branchName",
          u.name as "userName"
        FROM payments p
        LEFT JOIN branches b ON p.branch_id = b.id
        LEFT JOIN users u ON p.user_id = u.id
        ORDER BY p.created_at DESC
        LIMIT 5
      `);
      console.log(`   ✅ Payment history query works with ${historyResult.rows.length} records`);
      
      if (historyResult.rows.length > 0) {
        console.log('   Sample record:', {
          id: historyResult.rows[0].id,
          customer: historyResult.rows[0].customerName,
          amount: historyResult.rows[0].amount,
          status: historyResult.rows[0].currentStatus
        });
      }
    } catch (error) {
      console.log('   ❌ Payment history query failed');
      console.log('   Error:', error.message);
      return false;
    }
    
    console.log('\n✅ Database setup completed successfully!');
    console.log('🎉 Payment history should now work correctly in the admin dashboard.');
    return true;
    
  } catch (error) {
    console.error('❌ Database setup failed:', error.message);
    console.log('\nPlease ensure:');
    console.log('1. PostgreSQL is running');
    console.log('2. Database connection is configured correctly');
    console.log('3. Required tables (payments, branches, users) exist');
    return false;
  }
}

setupDatabase();