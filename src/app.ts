import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from 'dotenv';
import routes from './routes';
import Database from './utils/database';

config();

class App {
  public app: Application;
  private port: number;

  constructor() {
    this.app = express();
    this.port = parseInt(process.env.PORT || '3000');
    
    this.initializeMiddlewares();
    this.initializeRoutes();
    this.initializeErrorHandling();
  }

  private initializeMiddlewares(): void {
    this.app.use(helmet());
    
    this.app.use(cors({
      origin: process.env.NODE_ENV === 'production' ? false : '*',
      credentials: true
    }));

    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));

    if (process.env.NODE_ENV === 'development') {
      this.app.use((req: Request, res: Response, next: NextFunction) => {
        console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
        next();
      });
    }
  }

  private initializeRoutes(): void {
    this.app.use('/api', routes);

    this.app.get('/', (req: Request, res: Response) => {
      res.status(200).json({
        success: true,
        message: 'User Management Service API',
        version: '1.0.0',
        endpoints: {
          health: '/api/health',
          register: 'POST /api/users/register',
          login: 'POST /api/users/login',
          getUserById: 'GET /api/users/:id',
          getAllUsers: 'GET /api/users',
          blockUser: 'PUT /api/users/:id/block'
        }
      });
    });

    this.app.use((req: Request, res: Response) => {
      res.status(404).json({
        success: false,
        message: `Route ${req.originalUrl} not found`
      });
    });
  }

  private initializeErrorHandling(): void {
    this.app.use((error: Error, req: Request, res: Response, next: NextFunction) => {
      console.error('Global error handler:', error);
      
      res.status(500).json({
        success: false,
        message: process.env.NODE_ENV === 'production' 
          ? 'Internal server error' 
          : error.message,
        ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
      });
    });
  }

  public async start(): Promise<void> {
    try {
      const database = Database.getInstance();
      await database.$connect();
      console.log(' Database connected successfully');

      this.app.listen(this.port, () => {
        console.log(`Server is running on port ${this.port}`);
        console.log(`API Documentation available at http://localhost:${this.port}`);
        console.log(`Health check: http://localhost:${this.port}/api/health`);
      });
    } catch (error) {
      console.error('Failed to start server:', error);
      process.exit(1);
    }
  }

  public async stop(): Promise<void> {
    try {
      await Database.disconnect();
      console.log('Database disconnected successfully');
    } catch (error) {
      console.error('Error disconnecting database:', error);
    }
  }
}

export default App;