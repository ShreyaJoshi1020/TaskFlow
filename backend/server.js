// TaskFlow backend entry point
// Configure Express app, load routes, start server.

const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');
const { notFound, globalError } = require('./middleware/errorMiddleware');


dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/tasks', require('./routes/taskRoutes'));

// Error handling middleware
app.use(notFound);
app.use(globalError);

// Start accepting requests only after the database is ready.
const startServer = async () => {
  await connectDB();
  app.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
};

if (require.main === module) {
  startServer();
}

module.exports = app;
