import frappe
import random
from frappe.utils import now_datetime

@frappe.whitelist()
def all_items_returned(self):
        rental_items = self.get("rental_items") or []  
        if not rental_items:  
            frappe.throw("No rental items found for this booking entry.")

        for item in rental_items:
            if item.returned_item != 1:  
                return False

        return True

@frappe.whitelist()
def send_otp(booking_entry_id):
    booking_entry = frappe.get_doc("Booking Entry", booking_entry_id)

    # Validate if all rental items are returned before sending OTP
    # if not booking_entry.all_items_returned():
    #     frappe.throw("Please return all rental items before verifying the security document.")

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
    booking_entry = frappe.get_doc("Booking Entry", booking_entry_id)

    otp_entry = frappe.get_all("OTP Verification", filters={"phone": phone, "otp": otp, "verified": 0}, limit=1)

    if otp_entry:
        doc = frappe.get_doc("OTP Verification", otp_entry[0].name)
        doc.verified = 1
        doc.save(ignore_permissions=True)
        frappe.db.commit()
        return {"verified": True}
    
    return {"verified": False}
