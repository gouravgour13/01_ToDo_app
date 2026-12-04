require('dotenv').config();

const { initFirebaseAdmin } = require('./config/firebaseAdmin');
const { createApp } = require('./app');

const PORT = process.env.PORT || 3000;

initFirebaseAdmin();

const app = createApp();
app.listen(PORT, () => {
  console.log(`Todo app running at http://localhost:${PORT}`);
});
