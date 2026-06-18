const mongoose = require('mongoose');
mongoose.connect('mongodb://voting_mongodb:27017/karachi_voting').then(async () => {
  const db = mongoose.connection.db;
  const usersWithCnic = await db.collection('users').find({ cnic: { $exists: true } }).toArray();
  const usersWithHash = await db.collection('users').find({ cnicHash: { $exists: true } }).toArray();
  const votesWithCnic = await db.collection('votes').find({ voterCnic: { $exists: true } }).toArray();
  const votesWithHash = await db.collection('votes').find({ voterHash: { $exists: true } }).toArray();
  console.log('=== DB AUDIT ===');
  console.log('Users plaintext cnic (must be 0):', usersWithCnic.length);
  console.log('Users cnicHash count:', usersWithHash.length);
  console.log('Votes plaintext voterCnic (must be 0):', votesWithCnic.length);
  console.log('Votes voterHash count:', votesWithHash.length);
  if (usersWithHash[0]) {
    console.log('Sample maskedCnic:', usersWithHash[0].maskedCnic);
    console.log('Sample cnicHash prefix:', usersWithHash[0].cnicHash ? usersWithHash[0].cnicHash.substring(0, 20) + '...' : 'MISSING');
  }
  mongoose.connection.close();
}).catch(e => { console.error(e); process.exit(1); });
