"""
Passenger WSGI entry point for PlanetHoster deployment
This file is required for Python applications running on Passenger (cPanel)
"""
import sys
import os

# Add the backend directory to the Python path
INTERP = os.path.join(os.environ['HOME'], 'virtualenv', 'staff', 'api', '3.11', 'bin', 'python3')
if sys.executable != INTERP:
    os.execl(INTERP, INTERP, *sys.argv)

# Set the current directory
sys.path.insert(0, os.path.dirname(__file__))

# Load environment variables
from dotenv import load_dotenv
load_dotenv(os.path.join(os.path.dirname(__file__), '.env'))

# Import the FastAPI application
from server import app as application

# For debugging (remove in production if not needed)
def application_wrapper(environ, start_response):
    """Wrapper to handle WSGI requests"""
    return application(environ, start_response)
