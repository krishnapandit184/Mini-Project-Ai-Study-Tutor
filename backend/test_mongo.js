require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

async function test() {
  await mongoose.connect(process.env.MONGO_URI);
  const users = await User.find({});
  console.log('Found users in DB:', users);
  process.exit(0);
}

test();
