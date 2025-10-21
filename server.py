"""
ITU Course Schedule Planner - Development Server

A simple Python HTTP server that serves the static files for the ITU Course Schedule Planner.
Reads configuration from .env file and serves files from the correct directories.
"""

import os
import sys
import mimetypes
from pathlib import Path
from http.server import HTTPServer, SimpleHTTPRequestHandler
import urllib.parse

# Load environment variables from .env file
def load_env():
    """Load environment variables from .env file"""
    env_path = Path(__file__).parent / '.env'
    env_vars = {}
    
    if env_path.exists():
        with open(env_path, 'r') as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith('#'):
                    key, value = line.split('=', 1)
                    env_vars[key.strip()] = value.strip()
    
    return env_vars

class StaticFileHandler(SimpleHTTPRequestHandler):
    """Custom handler to serve static files with proper routing"""
    
    def __init__(self, *args, **kwargs):
        # Set the base directory to the project root
        self.base_path = Path(__file__).parent
        super().__init__(*args, directory=str(self.base_path), **kwargs)
    
    def do_GET(self):
        """Handle GET requests with proper file routing"""
        # Parse the URL
        parsed_path = urllib.parse.urlparse(self.path)
        path = parsed_path.path
        
        # Default to serving index.html from public directory
        if path == '/' or path == '':
            self.path = '/public/index.html'
        elif path.startswith('/src/'):
            # Serve files from src directory directly
            pass
        elif path.startswith('/public/'):
            # Serve files from public directory directly
            pass
        else:
            # For any other path, try to find it in public first, then src
            public_path = self.base_path / 'public' / path.lstrip('/')
            src_path = self.base_path / 'src' / path.lstrip('/')
            
            if public_path.exists():
                self.path = '/public' + path
            elif src_path.exists():
                self.path = '/src' + path
        
        # Call the parent method to handle the actual file serving
        return super().do_GET()
    
    def end_headers(self):
        """Add CORS headers for development"""
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        super().end_headers()
    
    def guess_type(self, path):
        """Ensure proper MIME types for common file extensions"""
        # Fix common MIME types that might not be detected correctly
        if path.endswith('.js'):
            return 'application/javascript'
        elif path.endswith('.css'):
            return 'text/css'
        elif path.endswith('.json'):
            return 'application/json'
        elif path.endswith('.html'):
            return 'text/html'
        else:
            # Use mimetypes module for other files
            mimetype, encoding = mimetypes.guess_type(path)
            return mimetype or 'application/octet-stream'

def main():
    """Main function to start the development server"""
    # Load environment variables
    env_vars = load_env()
    
    # Get configuration from environment variables or use defaults
    port = int(env_vars.get('PORT', 8297))
    host = '127.0.0.1'  # Default host for development
    
    # Create and start the server
    try:
        server = HTTPServer((host, port), StaticFileHandler)
        
        print(f"ITU Course Schedule Planner Development Server")
        print(f"Serving files from: {Path(__file__).parent}")
        print(f"Server running on: http://{host}:{port}")
        print("-" * 50)
        
        server.serve_forever()
        
    except KeyboardInterrupt:
        print("\n🛑 Server stopped by user")
        server.shutdown()
        sys.exit(0)
    except OSError as e:
        if e.errno == 48:  # Address already in use
            print(f"❌ Error: Port {port} is already in use")
            print(f"   Please check if another server is running or change the PORT in .env file")
        else:
            print(f"❌ Error starting server: {e}")
        sys.exit(1)
    except Exception as e:
        print(f"❌ Unexpected error: {e}")
        sys.exit(1)

if __name__ == '__main__':
    main()
