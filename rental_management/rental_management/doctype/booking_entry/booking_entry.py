import frappe
import random
from frappe.model.document import Document
from frappe.utils import now_datetime

class BookingEntry(Document):
    
    #validation for rental security document status change only after all items returned
    def on_update(self):
       for doc in self.get('custom_rental_security_documents'):
           if doc.status == 'Closed':
               for item in self.get('custom_rental_items'):
                   if item.returned_item == 0:
                       frappe.throw('Please return all items before closing the security document')
                    

#otp verification in booking entry rental document verification
@frappe.whitelist()
def send_otp(booking_entry_id):
    booking_entry = frappe.get_doc("Booking Entry", booking_entry_id)
    customer = frappe.get_doc("Customer", booking_entry.customer)
    phone = customer.mobile_no or customer.phone

    if not phone:
        frappe.throw("Customer has no phone number.")

    otp = str(random.randint(1000, 9999))
    otp_doc = frappe.get_doc({
        "doctype": "OTP Verification",
        "user": frappe.session.user,
        "otp": otp,
        "phone": phone,
        "time": now_datetime(),
        "verified": 0
    })
    otp_doc.insert(ignore_permissions=True)
    frappe.db.commit()

    return {"status": "success", "message": f"OTP sent to {phone}", "phone": phone}

@frappe.whitelist()
def verify_otp(phone, otp, booking_entry_id):
    otp_entry = frappe.get_all("OTP Verification", filters={"phone": phone, "otp": otp, "verified": 0}, limit=1)

    if otp_entry:
        doc = frappe.get_doc("OTP Verification", otp_entry[0].name)
        doc.verified = 1
        doc.save(ignore_permissions=True)
        frappe.db.commit()
        return {"verified": True}
    
    return {"verified": False}

