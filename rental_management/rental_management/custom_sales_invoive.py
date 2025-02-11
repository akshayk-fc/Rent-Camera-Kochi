import frappe
import random
from frappe.utils import now_datetime

@frappe.whitelist(allow_guest=True)
def send_otp_to_customer(sales_invoice_id):
    sales_invoice = frappe.get_doc("Sales Invoice", sales_invoice_id)
    customer_doc = frappe.get_doc("Customer", sales_invoice.customer)
    phone_number = customer_doc.mobile_no or customer_doc.phone
    if not phone_number:
        frappe.throw("Customer does not have a phone number.")
    otp = str(random.randint(1000, 9999))
    otp_entry = frappe.get_doc({
        "doctype": "OTP Verification",
        "user": frappe.session.user,
        "otp": otp,
        "phone": phone_number,
        "time": now_datetime(),
        "verified": 0
    })
    otp_entry.insert(ignore_permissions=True)
    frappe.db.commit()
    
    return {"status": "success", "message": f"OTP sent to {phone_number}"}



@frappe.whitelist(allow_guest=True)
def verify_otp_by_phone(phone, otp):
    otp_entry = frappe.get_all(
        "OTP Verification",
        filters={"otp": otp, "phone": phone, "verified": 0},
        fields=["name"]
    )

    if otp_entry:
        doc = frappe.get_doc("OTP Verification", otp_entry[0]["name"])
        doc.verified = 1
        doc.save(ignore_permissions=True)
        frappe.db.commit()
        return {"verified": True}
    else:
        return {"verified": False}




