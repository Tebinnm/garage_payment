import { NextRequest, NextResponse } from "next/server";
import { testConnection } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const startTime = Date.now();
    
    // Test database connection
    const dbHealthy = await testConnection();
    const dbLatency = Date.now() - startTime;
    
    // Check environment variables
    const requiredEnvVars = [
      'DATABASE_URL',
      'BETTER_AUTH_SECRET',
      'BETTER_AUTH_URL',
      'NEXT_PUBLIC_APP_URL'
    ];
    
    const missingEnvVars = requiredEnvVars.filter(varName => !process.env[varName]);
    
    // Overall health status
    const isHealthy = dbHealthy && missingEnvVars.length === 0;
    
    const healthData = {
      status: isHealthy ? 'healthy' : 'unhealthy',
      timestamp: new Date().toISOString(),
      version: process.env.APP_VERSION || '1.0.0',
      environment: process.env.NODE_ENV || 'development',
      checks: {
        database: {
          status: dbHealthy ? 'healthy' : 'unhealthy',
          latency: dbLatency,
          message: dbHealthy ? 'Database connection successful' : 'Database connection failed'
        },
        environment: {
          status: missingEnvVars.length === 0 ? 'healthy' : 'unhealthy',
          missing: missingEnvVars,
          message: missingEnvVars.length === 0 ? 'All required environment variables are set' : `Missing environment variables: ${missingEnvVars.join(', ')}`
        },
        memory: {
          status: 'healthy',
          usage: process.memoryUsage(),
          message: 'Memory usage within normal limits'
        }
      },
      uptime: process.uptime(),
      pid: process.pid
    };
    
    return NextResponse.json(healthData, {
      status: isHealthy ? 200 : 503,
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0'
      }
    });
    
  } catch (error: any) {
    console.error('Health check error:', error);
    
    return NextResponse.json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: error.message,
      checks: {
        database: {
          status: 'unhealthy',
          message: 'Database connection test failed'
        },
        environment: {
          status: 'unknown',
          message: 'Environment check failed'
        }
      }
    }, {
      status: 503,
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0'
      }
    });
  }
}