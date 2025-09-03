import App from './app';

// Handle uncaught exceptions
process.on('uncaughtException', (error: Error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason: unknown, promise: Promise<unknown>) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Handle SIGTERM and SIGINT for graceful shutdown
const handleShutdown = async (signal: string, app: App) => {
  console.log(`\n${signal} received. Shutting down gracefully...`);
  
  try {
    await app.stop();
    console.log('✅ Server shut down successfully');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error during shutdown:', error);
    process.exit(1);
  }
};

// Start the application
async function startServer() {
  try {
    const app = new App();
    
    // Register shutdown handlers
    process.on('SIGTERM', () => handleShutdown('SIGTERM', app));
    process.on('SIGINT', () => handleShutdown('SIGINT', app));
    
    // Start the server
    await app.start();
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Start the server
startServer();