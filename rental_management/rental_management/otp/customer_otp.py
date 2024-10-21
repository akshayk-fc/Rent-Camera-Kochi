# import random
# import string
# import frappe
# from frappe.core.doctype.sms_settings.sms_settings import send_sms
# from frappe.utils import datetime
# from datetime import datetime
# from frappe.utils import get_datetime, add_to_date, now_datetime

# @frappe.whitelist()
# def send_otp_and_save(mobile_no):
#     try:
#         if not mobile_no or len(mobile_no) != 10 or not mobile_no.isdigit():
#             return {"success": False, "message": "Please enter a valid 10-digit mobile number."}
        
#         otp_code = ''.join(random.choices(string.digits, k=4)) 
#         message = "{0} is your one-time password (OTP)".format(otp_code)
#         send_sms([mobile_no], message)

#         # Create a new OTP Verification document
#         otp_verification = frappe.new_doc("OTP Verification")
#         otp_verification.phone = mobile_no
#         otp_verification.otp = otp_code
#         otp_verification.time = datetime.now() 
#         otp_verification.save(ignore_permissions=True)

#         customer = frappe.db.exists("Customer", {"mobile_no": mobile_no})
#         if customer:
#             customer_doc = frappe.get_doc("Customer", customer)
#             customer_doc.custom_verify_otp = otp_code  # Update the custom_verify_otp field
#             customer_doc.save(ignore_permissions=True)  # Save the changes
            
#         return {"success": True, "otp_code": otp_code, "message": "OTP sent successfully."}
    
#     except Exception as e:
#         frappe.log_error(frappe.get_traceback(), "OTP Generation Error")
#         return {"success": False, "message": str(e)}



# @frappe.whitelist()
# def save_customer_details(customer_name, mobile_no):
#     try:
#         existing_customer = frappe.db.exists("Customer", customer_name)
#         if existing_customer:
#             return {"success": False, "message": "Customer already exists."}

#         customer = frappe.new_doc("Customer")
#         customer.customer_name = customer_name
#         customer.mobile_no = mobile_no  
#         customer.insert(ignore_permissions=True)

#         return {"success": True, "message": "Customer details saved successfully."}
    
#     except Exception as e:
#         frappe.log_error(frappe.get_traceback(), "Customer Saving Error")
#         return {"success": False, "message": str(e)}



# @frappe.whitelist()
# def verify_otp_details(phone, otp_value, time):
#     try:
#         current_time = get_datetime(time)
#         otp_record = frappe.db.get_value("OTP Verification",
#                                          {"phone": phone, "otp": otp_value},
#                                          ["name", "creation"])
#         if otp_record:
#             otp_creation_time = get_datetime(otp_record[1])
#             # Define OTP expiry time (10 minutes from creation)
#             otp_expiry_time = add_to_date(otp_creation_time, seconds=60)

#             # Check if the current time is within the OTP validity window
#             if current_time <= otp_expiry_time:
#                 return {"valid": True}
#             else:
#                 return {"valid": False, "message": "OTP has expired."}
#         else:
#             return {"valid": False, "message": "Invalid OTP."}
#     except Exception as e:
#         frappe.log_error(frappe.get_traceback(), "OTP Verification Error")
#         return {"valid": False, "message": str(e)}




# import random
# import string
# import frappe
# from frappe.core.doctype.sms_settings.sms_settings import send_sms
# from frappe.utils import get_datetime, add_to_date, now_datetime
# from datetime import datetime

# @frappe.whitelist()
# def handle_otp_and_customer(mobile_no=None, customer_name=None, otp_value=None, action=None):
#     try:
#         if action == "send_otp":
#             # Validate mobile number
#             if not mobile_no or len(mobile_no) != 10 or not mobile_no.isdigit():
#                 return {"success": False, "message": "Please enter a valid 10-digit mobile number."}
            
#             # Generate and send OTP
#             otp_code = ''.join(random.choices(string.digits, k=4))
#             send_sms([mobile_no], f"{otp_code} is your one-time password (OTP)")
            
#             # Save OTP in OTP Verification doctype
#             otp_verification = frappe.new_doc("OTP Verification")
#             otp_verification.phone = mobile_no
#             otp_verification.otp = otp_code
#             otp_verification.time = datetime.now()
#             otp_verification.save(ignore_permissions=True)
            
#             # Update customer with OTP
#             customer = frappe.db.exists("Customer", {"mobile_no": mobile_no})
#             if customer:
#                 customer_doc = frappe.get_doc("Customer", customer)
#                 customer_doc.custom_verify_otp = otp_code
#                 customer_doc.save(ignore_permissions=True)
            
#             return {"success": True, "message": "OTP sent successfully.", "otp_code": otp_code}
        
#         elif action == "save_customer":
#             if frappe.db.exists("Customer", customer_name):
#                 return {"success": False, "message": "Customer already exists."}
            
#             # Save new customer
#             customer = frappe.new_doc("Customer")
#             customer.customer_name = customer_name
#             customer.mobile_no = mobile_no
#             customer.insert(ignore_permissions=True)
            
#             return {"success": True, "message": "Customer saved successfully."}
        
#         elif action == "verify_otp":
#             current_time = get_datetime(now_datetime())
#             otp_record = frappe.db.get_value("OTP Verification", {"phone": mobile_no, "otp": otp_value}, ["name", "creation"])
            
#             if otp_record:
#                 otp_creation_time = get_datetime(otp_record[1])
#                 otp_expiry_time = add_to_date(otp_creation_time, seconds=600)
                
#                 if current_time <= otp_expiry_time:
#                     return {"valid": True, "message": "OTP verified successfully."}
#                 else:
#                     return {"valid": False, "message": "OTP has expired."}
#             else:
#                 return {"valid": False, "message": "Invalid OTP."}
    
#     except Exception as e:
#         frappe.log_error(frappe.get_traceback(), "OTP/Customer Handling Error")
#         return {"success": False, "message": str(e)}



import random
import string
import frappe
from frappe.utils import get_datetime, add_to_date, now_datetime
from datetime import datetime

@frappe.whitelist()
def handle_otp_and_customer(mobile_no=None, customer_name=None, otp_value=None, action=None):
    try:
        if action == "send_otp":
            if not mobile_no or len(mobile_no) != 10 or not mobile_no.isdigit():
                return {"success": False, "message": "Please enter a valid 10-digit mobile number."}
            otp_code = ''.join(random.choices(string.digits, k=4))
            # Send OTP via SMS
            #send_sms([mobile_no], f"{otp_code} is your one-time password (OTP)")  # Uncomment for production
            
            # Save OTP in OTP Verification doctype
            otp_verification = frappe.new_doc("OTP Verification")
            otp_verification.phone = mobile_no
            otp_verification.otp = otp_code
            otp_verification.time = datetime.now()
            # otp_verification.customer_name = customer_name  # Add customer name here
            otp_verification.save(ignore_permissions=True)
            
            return {"success": True, "message": "OTP sent successfully.", "otp_code": otp_code}  # For testing purpose, sending OTP back
        
        elif action == "save_customer":
            otp_record = frappe.db.get_value("OTP Verification", {"phone": mobile_no, "otp": otp_value}, ["name", "creation"])

            if not otp_record:
                return {"success": False, "message": "Invalid OTP. Please enter the correct OTP."}
            
            # Check if OTP is expired (60-second expiry)
            current_time = get_datetime(now_datetime())
            otp_creation_time = get_datetime(otp_record[1])
            otp_expiry_time = add_to_date(otp_creation_time, seconds=60)
            
            if current_time > otp_expiry_time:
                return {"success": False, "message": "OTP has expired. Please request a new OTP."}
            # Check if customer already exists
            if frappe.db.exists("Customer", {"mobile_no": mobile_no}):
                return {"success": False, "message": "Customer already exists with this mobile number."}
            
            # Save the new customer if OTP is valid
            customer = frappe.new_doc("Customer")
            customer.customer_name = customer_name
            customer.mobile_no = mobile_no
            customer.insert(ignore_permissions=True)
            
            return {"success": True, "message": "Customer saved successfully."}
    
    except Exception as e:
        frappe.log_error(frappe.get_traceback(), "OTP/Customer Handling Error")
        return {"success": False, "message": str(e)}
