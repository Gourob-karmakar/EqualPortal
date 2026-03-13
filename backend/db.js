require('dotenv').config({ path: './.env' }); // Load environment variables
const mongoose = require('mongoose');

const connectOnce = async (uri) => {
  return mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
    connectTimeoutMS: 10000,
  });
};

const connectToDB = async () => {
  const primaryUri = process.env.MONGODB_URI;
  const directUri = process.env.MONGODB_URI_DIRECT;

  if (!primaryUri) {
    console.error('Could not connect to DB: MONGODB_URI is missing in backend/.env');
    process.exit(1);
  }

  try {
    await connectOnce(primaryUri);
    console.log('Connected to DB');
  } catch (err) {
    const primaryMsg = err?.message || String(err);
    console.error(`Could not connect to DB with MONGODB_URI: ${primaryMsg}`);

    const shouldTryDirect = primaryUri.startsWith('mongodb+srv://') && Boolean(directUri);
    if (!shouldTryDirect) {
      process.exit(1);
    }

    try {
      await connectOnce(directUri);
      console.log('Connected to DB using MONGODB_URI_DIRECT fallback');
    } catch (fallbackErr) {
      const fallbackMsg = fallbackErr?.message || String(fallbackErr);
      console.error(`Could not connect to DB with MONGODB_URI_DIRECT: ${fallbackMsg}`);
      process.exit(1);
    }
  }
};


module.exports = connectToDB 
