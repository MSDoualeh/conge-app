import requests
import sys
import json
from datetime import datetime
import os

class DjibahSeafoodAPITester:
    def __init__(self, base_url="https://djibah-hr-system.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
        
        result = {
            "test_name": name,
            "success": success,
            "details": details,
            "timestamp": datetime.now().isoformat()
        }
        self.test_results.append(result)
        
        status = "✅ PASSED" if success else "❌ FAILED"
        print(f"{status} - {name}")
        if details:
            print(f"   Details: {details}")

    def run_test(self, name, method, endpoint, expected_status, data=None, files=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        if self.token:
            headers['Authorization'] = f'Bearer {self.token}'
        
        if files:
            # Remove Content-Type for file uploads
            headers.pop('Content-Type', None)

        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers)
            elif method == 'POST':
                if files:
                    response = requests.post(url, files=files, headers=headers)
                else:
                    response = requests.post(url, json=data, headers=headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)

            success = response.status_code == expected_status
            
            if success:
                try:
                    response_data = response.json() if response.content else {}
                    self.log_test(name, True, f"Status: {response.status_code}")
                    return True, response_data
                except:
                    self.log_test(name, True, f"Status: {response.status_code} (No JSON response)")
                    return True, {}
            else:
                error_msg = f"Expected {expected_status}, got {response.status_code}"
                try:
                    error_detail = response.json().get('detail', 'No error detail')
                    error_msg += f" - {error_detail}"
                except:
                    error_msg += f" - Response: {response.text[:200]}"
                
                self.log_test(name, False, error_msg)
                return False, {}

        except Exception as e:
            self.log_test(name, False, f"Exception: {str(e)}")
            return False, {}

    def test_admin_login(self):
        """Test admin login with correct credentials"""
        success, response = self.run_test(
            "Admin Login",
            "POST",
            "auth/login",
            200,
            data={"email": "admin@djibahseafood.com", "password": "admin123"}
        )
        
        if success and 'access_token' in response:
            self.token = response['access_token']
            self.log_test("Token Extraction", True, "JWT token obtained successfully")
            return True
        else:
            self.log_test("Token Extraction", False, "No access token in response")
            return False

    def test_admin_login_invalid(self):
        """Test admin login with invalid credentials"""
        success, _ = self.run_test(
            "Admin Login (Invalid Credentials)",
            "POST",
            "auth/login",
            401,
            data={"email": "wrong@email.com", "password": "wrongpass"}
        )
        return success

    def test_get_current_admin(self):
        """Test getting current admin info"""
        if not self.token:
            self.log_test("Get Current Admin", False, "No token available")
            return False
        
        success, response = self.run_test(
            "Get Current Admin",
            "GET",
            "auth/me",
            200
        )
        
        if success and 'email' in response:
            self.log_test("Admin Info Validation", True, f"Admin email: {response['email']}")
        
        return success

    def test_get_employees_empty(self):
        """Test getting employees list (should be empty initially or contain test employee)"""
        if not self.token:
            self.log_test("Get Employees", False, "No token available")
            return False, []
        
        success, response = self.run_test(
            "Get Employees List",
            "GET",
            "employees",
            200
        )
        
        if success:
            employee_count = len(response) if isinstance(response, list) else 0
            self.log_test("Employee Count Check", True, f"Found {employee_count} employees")
            return True, response
        
        return False, []

    def test_create_employee(self):
        """Test creating a new employee"""
        if not self.token:
            self.log_test("Create Employee", False, "No token available")
            return False, None
        
        employee_data = {
            "first_name": "Test",
            "last_name": "Employee",
            "position": "Marin",
            "boat": "Chalutier Neptune"
        }
        
        success, response = self.run_test(
            "Create Employee",
            "POST",
            "employees",
            200,
            data=employee_data
        )
        
        if success and 'id' in response:
            employee_id = response['id']
            badge_id = response.get('employee_id', 'Unknown')
            self.log_test("Employee Creation Validation", True, 
                         f"Employee ID: {employee_id}, Badge: {badge_id}")
            
            # Validate auto-generated badge format
            if badge_id.startswith('DJIBAH') and len(badge_id) == 9:
                self.log_test("Badge Format Validation", True, f"Badge format correct: {badge_id}")
            else:
                self.log_test("Badge Format Validation", False, f"Invalid badge format: {badge_id}")
            
            # Check QR code generation
            if response.get('qrcode_url'):
                self.log_test("QR Code Generation", True, f"QR code URL: {response['qrcode_url']}")
            else:
                self.log_test("QR Code Generation", False, "No QR code URL generated")
            
            return True, response
        
        return False, None

    def test_get_employee_by_id(self, employee_id):
        """Test getting employee by ID"""
        if not self.token or not employee_id:
            self.log_test("Get Employee by ID", False, "No token or employee ID available")
            return False
        
        success, response = self.run_test(
            "Get Employee by ID",
            "GET",
            f"employees/{employee_id}",
            200
        )
        
        if success and response.get('id') == employee_id:
            self.log_test("Employee Data Validation", True, 
                         f"Employee: {response.get('first_name')} {response.get('last_name')}")
        
        return success

    def test_update_employee(self, employee_id):
        """Test updating employee information"""
        if not self.token or not employee_id:
            self.log_test("Update Employee", False, "No token or employee ID available")
            return False
        
        update_data = {
            "first_name": "Updated",
            "last_name": "Employee",
            "position": "Capitaine",
            "boat": "Bateau Principal"
        }
        
        success, response = self.run_test(
            "Update Employee",
            "PUT",
            f"employees/{employee_id}",
            200,
            data=update_data
        )
        
        if success:
            if (response.get('first_name') == 'Updated' and 
                response.get('position') == 'Capitaine'):
                self.log_test("Update Validation", True, "Employee data updated correctly")
            else:
                self.log_test("Update Validation", False, "Employee data not updated properly")
        
        return success

    def test_verify_employee_public(self, badge_id):
        """Test public employee verification (no auth required)"""
        if not badge_id:
            self.log_test("Verify Employee (Public)", False, "No badge ID available")
            return False
        
        # Temporarily remove token for public endpoint
        temp_token = self.token
        self.token = None
        
        success, response = self.run_test(
            "Verify Employee (Public)",
            "GET",
            f"verify/{badge_id}",
            200
        )
        
        # Restore token
        self.token = temp_token
        
        if success and response.get('employee_id') == badge_id:
            self.log_test("Public Verification Validation", True, 
                         f"Verified employee: {response.get('first_name')} {response.get('last_name')}")
        
        return success

    def test_delete_employee(self, employee_id):
        """Test deleting an employee"""
        if not self.token or not employee_id:
            self.log_test("Delete Employee", False, "No token or employee ID available")
            return False
        
        success, response = self.run_test(
            "Delete Employee",
            "DELETE",
            f"employees/{employee_id}",
            200
        )
        
        if success:
            # Verify employee is actually deleted
            deleted_success, _ = self.run_test(
                "Verify Employee Deletion",
                "GET",
                f"employees/{employee_id}",
                404
            )
            
            if deleted_success:
                self.log_test("Deletion Verification", True, "Employee successfully deleted")
            else:
                self.log_test("Deletion Verification", False, "Employee still exists after deletion")
        
        return success

    def run_all_tests(self):
        """Run comprehensive test suite"""
        print("🚀 Starting Djibah Seafood API Test Suite")
        print("=" * 60)
        
        # Test authentication
        if not self.test_admin_login():
            print("\n❌ CRITICAL: Admin login failed. Cannot proceed with authenticated tests.")
            return self.generate_report()
        
        # Test invalid login
        self.test_admin_login_invalid()
        
        # Test admin info
        self.test_get_current_admin()
        
        # Test employee operations
        success, initial_employees = self.test_get_employees_empty()
        
        # Create test employee
        create_success, new_employee = self.test_create_employee()
        employee_id = new_employee.get('id') if new_employee else None
        badge_id = new_employee.get('employee_id') if new_employee else None
        
        if employee_id:
            # Test individual employee operations
            self.test_get_employee_by_id(employee_id)
            self.test_update_employee(employee_id)
            
            # Test public verification
            if badge_id:
                self.test_verify_employee_public(badge_id)
            
            # Clean up - delete test employee
            self.test_delete_employee(employee_id)
        
        return self.generate_report()

    def generate_report(self):
        """Generate test report"""
        print("\n" + "=" * 60)
        print("📊 TEST RESULTS SUMMARY")
        print("=" * 60)
        
        success_rate = (self.tests_passed / self.tests_run * 100) if self.tests_run > 0 else 0
        
        print(f"Total Tests: {self.tests_run}")
        print(f"Passed: {self.tests_passed}")
        print(f"Failed: {self.tests_run - self.tests_passed}")
        print(f"Success Rate: {success_rate:.1f}%")
        
        if self.tests_run - self.tests_passed > 0:
            print("\n❌ FAILED TESTS:")
            for result in self.test_results:
                if not result['success']:
                    print(f"   • {result['test_name']}: {result['details']}")
        
        # Return exit code
        return 0 if success_rate >= 80 else 1

def main():
    """Main test execution"""
    tester = DjibahSeafoodAPITester()
    return tester.run_all_tests()

if __name__ == "__main__":
    sys.exit(main())