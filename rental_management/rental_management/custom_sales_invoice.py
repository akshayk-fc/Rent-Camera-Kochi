import frappe
import random
from frappe.utils import now_datetime
from frappe.model.document import Document

@frappe.whitelist(allow_guest=True)
def send_otp_to_customer(sales_invoice_id):
    sales_invoice = frappe.get_doc("Sales Invoice", sales_invoice_id)
    customer_doc = frappe.get_doc("Customer", sales_invoice.customer)
    phone_number = customer_doc.mobile_no or customer_doc.phone
    customer_name = customer_doc.customer_name
    
    if not phone_number:
        frappe.throw("Customer does not have a phone number.")
    otp = str(random.randint(1000, 9999))
    otp_entry = frappe.get_doc({
        "doctype": "OTP Verification",
        "user": frappe.session.user,
        "otp": otp,
        "phone": phone_number,
        "time": now_datetime(),
        "verified": 0,
        "custom_customer_name":customer_name
    })
    otp_entry.insert(ignore_permissions=True)
    frappe.db.commit()
    
    return {"status": "success", "customer_name":f"{customer_name}","message": f"OTP sent to {phone_number}"}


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

#function to fetch rental_items data     
def fetch_booking_details(doc, method):
    if not doc.custom_booking_entry:
        return
    booking_entry = frappe.get_doc("Booking Entry", doc.custom_booking_entry)
    if not booking_entry:
        frappe.throw(f"Booking Entry {doc.custom_booking_entry} not found.")
    doc.booking_details_sal = []

    if not doc.custom_rental_items:
        for row in booking_entry.rental_items:
            doc.append("custom_rental_items", {  
                "rental_item_id": row.rental_item_id,
                "item_name": row.item_name,
                "pricelist_name": row.pricelist_name,
                "price": row.price,
                "stock_quantity": row.stock_quantity,
                "quantity": row.quantity,
                "amount": row.amount
            })






