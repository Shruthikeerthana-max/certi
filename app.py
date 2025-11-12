'''from flask import Flask, jsonify, request
from flask_cors import CORS
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.chrome.options import Options
from selenium.common.exceptions import TimeoutException, NoSuchElementException, WebDriverException
from datetime import datetime
import logging
import time
import os

app = Flask(__name__)
CORS(app)

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# PSNA Result Portal Configuration (UPDATE THESE VALUES)
PSNA_CONFIG = {
    "result_url": "https://shruthikeerthana-max.github.io/psna-result-portal/",
    "selectors": {
        "regno_field": "regNo",          # ID of registration number input
        "dob_field": "dob",              # ID of date of birth input 
        "submit_button": "searchBtn",     # ID of submit button
        "status_message": "statusMessage" # ID of status message div
    },
    "timeout": 20,  # Maximum wait time in seconds
    "required_classes": {
        "clear": "clear",    # Class when student is clear
        "arrear": "arrear"   # Class when student has arrears
    }
}

def init_driver():
    """Initialize and configure Chrome WebDriver"""
    chrome_options = Options()
    
    # Headless configuration
    chrome_options.add_argument("--headless")
    chrome_options.add_argument("--no-sandbox")
    chrome_options.add_argument("--disable-dev-shm-usage")
    chrome_options.add_argument("--disable-gpu")
    chrome_options.add_argument("--window-size=1920,1080")
    
    # Mimic real browser
    chrome_options.add_argument("user-agent=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36")
    
    return webdriver.Chrome(options=chrome_options)

def automate_psna_portal(regno: str, dob: str) -> dict:
    """Automate PSNA portal navigation and result checking"""
    driver = init_driver()
    try:
        # Step 1: Navigate to portal
        logger.info(f"Accessing {PSNA_CONFIG['result_url']}")
        driver.get(PSNA_CONFIG["result_url"])
        
        # Wait for page to load
        WebDriverWait(driver, PSNA_CONFIG["timeout"]).until(
            EC.presence_of_element_located((By.TAG_NAME, "body"))
        )
        time.sleep(2)  # Additional buffer time

        # Step 2: Fill registration number
        regno_field = WebDriverWait(driver, PSNA_CONFIG["timeout"]).until(
            EC.element_to_be_clickable((By.ID, PSNA_CONFIG["selectors"]["regno_field"]))
        )
        regno_field.clear()
        regno_field.send_keys(regno)
        logger.info(f"Filled registration number: {regno}")

        # Step 3: Fill date of birth
        dob_field = driver.find_element(By.ID, PSNA_CONFIG["selectors"]["dob_field"])
        dob_field.clear()
        dob_field.send_keys(dob)
        logger.info(f"Filled date of birth: {dob}")

        # Step 4: Submit form
        submit_button = driver.find_element(By.ID, PSNA_CONFIG["selectors"]["submit_button"])
        submit_button.click()
        logger.info("Form submitted")

        # Step 5: Check result status
        status_element = WebDriverWait(driver, PSNA_CONFIG["timeout"]).until(
            EC.visibility_of_element_located((By.ID, PSNA_CONFIG["selectors"]["status_message"]))
        )
        
        # Determine status
        status_class = status_element.get_attribute("class")
        status_text = status_element.text.lower()
        
        logger.info(f"Status class: {status_class}, text: {status_text}")
        
        if PSNA_CONFIG["required_classes"]["arrear"] in status_class or "arrear" in status_text:
            return {"status": "arrear", "message": "Student has arrears"}
        elif PSNA_CONFIG["required_classes"]["clear"] in status_class or "clear" in status_text:
            return {"status": "clear", "message": "Student is clear"}
        else:
            return {"status": "unknown", "message": "Could not determine status"}

    except TimeoutException:
        logger.error("Timed out waiting for page elements")
        return {"error": "Page load timeout"}
    except NoSuchElementException as e:
        logger.error(f"Element not found: {str(e)}")
        return {"error": f"Missing page element: {str(e)}"}
    except WebDriverException as e:
        logger.error(f"Browser error: {str(e)}")
        return {"error": f"Browser automation failed: {str(e)}"}
    except Exception as e:
        logger.error(f"Unexpected error: {str(e)}")
        return {"error": f"Automation failed: {str(e)}"}
    finally:
        driver.quit()

@app.route('/api/verify-student', methods=['POST'])
def verify_student():
    """Endpoint to verify student status"""
    try:
        # Validate input
        data = request.get_json()
        if not data or 'regNumber' not in data or 'dob' not in data:
            return jsonify({"error": "Missing registration number or date of birth"}), 400

        # Run automation
        result = automate_psna_portal(data['regNumber'], data['dob'])
        
        # Return appropriate response
        if "error" in result:
            return jsonify({"error": result["error"]}), 500
        elif result["status"] == "arrear":
            return jsonify({
                "status": "blocked",
                "message": "Student has arrears - cannot proceed",
                "timestamp": datetime.now().isoformat()
            }), 403
        elif result["status"] == "clear":
            return jsonify({
                "status": "approved", 
                "message": "Student is clear - proceed with data entry",
                "timestamp": datetime.now().isoformat()
            }), 200
        else:
            return jsonify({
                "status": "unknown",
                "message": "Could not verify student status",
                "timestamp": datetime.now().isoformat()
            }), 400

    except Exception as e:
        logger.error(f"API error: {str(e)}")
        return jsonify({
            "error": "Student verification failed",
            "details": str(e)
        }), 500

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({
        "status": "healthy",
        "timestamp": datetime.now().isoformat()
    }), 200

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)'''
from flask import Flask, jsonify, request
from flask_cors import CORS
from blockchain import Blockchain
import json
from typing import Dict, Any

app = Flask(__name__)
CORS(app, resources={
    r"/api/*": {
        "origins": "*",
        "methods": ["GET", "POST", "OPTIONS"],
        "allow_headers": ["Content-Type"]
    }
})
blockchain = Blockchain()

@app.route('/api/issue', methods=['POST'])
def issue_certificate() -> Dict[str, Any]:
    """
    Issue a new certificate and add to blockchain
    Expected JSON:
    {
        "issuer": "Institution Name",
        "student": "Student Name",
        "certificate_data": {
            "degree": "B.Tech IT",
            "year": 2024,
            ...
        }
    }
    """
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No JSON data provided'}), 400

        required = ['issuer', 'student', 'certificate_data']
        if not all(k in data for k in required):
            return jsonify({'error': f'Missing fields. Required: {required}'}), 400

        if not isinstance(data['certificate_data'], dict):
            return jsonify({'error': 'certificate_data must be a JSON object'}), 400

        cert_hash = blockchain.hash(data['certificate_data'])
        index = blockchain.new_transaction(
            issuer=data['issuer'],
            student=data['student'],
            certificate_hash=cert_hash
        )

        last_block = blockchain.last_block
        proof = blockchain.proof_of_work(last_block['proof'])
        block = blockchain.new_block(proof)

        return jsonify({
            'message': 'Certificate issued successfully',
            'block_index': block['index'],
            'certificate_hash': cert_hash,
            'timestamp': block['timestamp'],
            'transaction_index': index
        }), 201

    except Exception as e:
        return jsonify({'error': f'Server error: {str(e)}'}), 500

@app.route('/api/verify', methods=['POST', 'OPTIONS'])
def verify_certificate() -> Dict[str, Any]:
    """
    Verify certificate existence
    Accepts:
    - POST with JSON: {"certificate_data": {...}} or {"certificate_hash": "..."}
    """
    try:
        if request.method == 'OPTIONS':
            return jsonify({}), 200

        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No JSON data provided'}), 400

        if 'certificate_hash' in data:
            cert_hash = data['certificate_hash']
        elif 'certificate_data' in data:
            cert_hash = blockchain.hash(data['certificate_data'])
        else:
            return jsonify({'error': 'Provide either certificate_hash or certificate_data'}), 400

        verification = blockchain.verify_certificate(cert_hash)
        
        if verification['status'] == 'VALID':
            return jsonify({
                'valid': True,
                'certificate_hash': cert_hash,
                'block_index': verification['block_index'],
                'timestamp': verification['timestamp'],
                'issuer': verification['issuer'],
                'student': verification['student']
            }), 200
        else:
            return jsonify({
                'valid': False,
                'certificate_hash': cert_hash,
                'message': 'Certificate not found in blockchain'
            }), 404

    except Exception as e:
        return jsonify({'error': f'Verification failed: {str(e)}'}), 500

@app.route('/api/verify/<string:certificate_hash>', methods=['GET'])
def verify_certificate_by_hash(certificate_hash: str) -> Dict[str, Any]:
    """
    Verify certificate by hash (GET endpoint)
    """
    try:
        verification = blockchain.verify_certificate(certificate_hash)
        
        if verification['status'] == 'VALID':
            return jsonify({
                'valid': True,
                'certificate_hash': certificate_hash,
                'block_index': verification['block_index'],
                'timestamp': verification['timestamp'],
                'issuer': verification['issuer'],
                'student': verification['student']
            }), 200
        else:
            return jsonify({
                'valid': False,
                'certificate_hash': certificate_hash,
                'message': 'Certificate not found in blockchain'
            }), 404

    except Exception as e:
        return jsonify({'error': f'Verification failed: {str(e)}'}), 500

@app.route('/api/chain', methods=['GET'])
def get_chain() -> Dict[str, Any]:
    """Return the full blockchain"""
    return jsonify({
        'chain': blockchain.chain,
        'length': len(blockchain.chain),
        'valid': blockchain.validate_chain()
    }), 200

@app.route('/api/health', methods=['GET'])
def health_check() -> Dict[str, Any]:
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'chain_valid': blockchain.validate_chain(),
        'blocks': len(blockchain.chain),
        'pending_transactions': len(blockchain.current_transactions)
    }), 200

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)