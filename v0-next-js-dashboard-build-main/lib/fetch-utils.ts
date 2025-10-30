// Enhanced fetch utilities with better error handling and retry logic

interface FetchOptions extends RequestInit {
  retries?: number;
  retryDelay?: number;
  timeout?: number;
}

// Enhanced fetch wrapper with retry logic and better error handling
export const fetchWithRetry = async (
  url: string, 
  options: FetchOptions = {}, 
  retries: number = 3
): Promise<Response> => {
  const { retries: maxRetries = 3, retryDelay = 1000, timeout = 10000, ...fetchOptions } = options;
  
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      // Create abort controller for timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeout);
      
      const response = await fetch(url, {
        ...fetchOptions,
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          ...fetchOptions.headers,
        },
      });
      
      clearTimeout(timeoutId);
      
      if (response.ok) {
        return response;
      }
      
      // If it's the last attempt, throw the error
      if (attempt === maxRetries - 1) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      // Wait before retry (exponential backoff)
      await new Promise(resolve => setTimeout(resolve, retryDelay * Math.pow(2, attempt)));
      
    } catch (error: any) {
      // If it's the last attempt, throw the error
      if (attempt === maxRetries - 1) {
        console.error(`Fetch failed after ${maxRetries} attempts:`, error);
        throw error;
      }
      
      // Log warning for retry attempts
      console.warn(`Fetch attempt ${attempt + 1} failed, retrying...`, error.message);
      
      // Wait before retry (exponential backoff)
      await new Promise(resolve => setTimeout(resolve, retryDelay * Math.pow(2, attempt)));
    }
  }
  
  throw new Error('All fetch attempts failed');
};

// Safe fetch for auth endpoints with proper error handling
export const fetchAuth = async (url: string = '/api/auth'): Promise<{ user: any; session: any } | null> => {
  try {
    const response = await fetchWithRetry(url, {
      method: 'GET',
      retries: 2,
      retryDelay: 1000,
      timeout: 5000,
    });
    
    if (response.ok) {
      const data = await response.json();
      return data;
    } else {
      console.warn(`Auth endpoint returned status: ${response.status}`);
      return null;
    }
  } catch (error: any) {
    console.error('Auth fetch failed:', error.message);
    
    // Check if it's a network error
    if (error.name === 'AbortError') {
      console.error('Request timed out - server may not be running');
    } else if (error.message.includes('Failed to fetch')) {
      console.error('Network error - check if server is running and accessible');
    }
    
    return null;
  }
};

// Check if server is available
export const checkServerHealth = async (): Promise<boolean> => {
  try {
    const response = await fetchWithRetry('/api/health', {
      method: 'GET',
      retries: 1,
      timeout: 3000,
    });
    return response.ok;
  } catch (error) {
    console.error('Server health check failed:', error);
    return false;
  }
};

// Utility to handle auth errors gracefully
export const handleAuthError = (error: any, fallbackAction: () => void) => {
  console.error('Authentication error:', error);
  
  if (error.message.includes('Failed to fetch')) {
    console.error('Server connection failed - please check if the server is running');
  } else if (error.message.includes('timeout')) {
    console.error('Request timed out - server may be slow to respond');
  } else {
    console.error('Unexpected authentication error');
  }
  
  // Execute fallback action
  fallbackAction();
};

