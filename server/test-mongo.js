const mongoose = require('mongoose');
require('dotenv').config();
console.log('Testing MONGO_URI:', process.env.MONGO_URI);
mongoose.connect(process.env.MONGO_URI)
  .then(() => { console.log('Connected to MongoDB'); process.exit(0); })
  .catch(err => { console.error('MongoDB Connection Error:', err); process.exit(1); });
