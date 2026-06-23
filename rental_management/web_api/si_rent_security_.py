import frappe
import random
import requests
from frappe.utils import now_datetime
# from frappe.core.doctype.sms_settings.sms_settings import send_sms as core_send_sms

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

    # Attempt to send SMS using Frappe's SMS Settings helper
    try:
        otp_message = (
        f"Dear {customer.customer_name}, we are ready to return your "
        f"security document. Please share the OTP {otp} with the person "
        f"returning the rented items if you approve the handover.\n\n"
        f"- RENT CAMERA KOCHI"
        )

        # core_send_sms([phone], f"Your OTP is {otp}")
        send_custom_sms(
        phone=phone,
        message=otp_message,
        template_id="1007742517268541986"
    )
    except Exception:
        frappe.log_error(frappe.get_traceback(), f"Failed to send OTP SMS to {phone}")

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


@frappe.whitelist()
def update_booking_security_status(sales_invoice):

    frappe.log_error(f"SI: {sales_invoice}", "DEBUG API")

    doc = frappe.get_doc("Sales Invoice", sales_invoice)

    if not doc.custom_booking_entry:
        frappe.log_error("No Booking Linked", "DEBUG")
        return {"status": "failed"}

    for row in doc.custom_rental_security_documents:

        frappe.log_error(f"Row Status: {row.status}", "DEBUG ROW")

        if row.status and "open" in row.status.lower():

            frappe.db.set_value(
                "Booking Entry",
                doc.custom_booking_entry,
                "security_document_status",
                "Document Pending To Return"
            )

            frappe.db.commit()

            frappe.log_error("UPDATED", "DEBUG SUCCESS")

            return {"status": "success"}

    return {"status": "no_change"}

# #############Get Security Document Status###################

@frappe.whitelist()
def get_security_document_status(customer=None, booking_entry=None):

    if not customer or not booking_entry:
        return {
            "status": "failed",
            "message": "Customer and Booking Entry are required"
        }

    booking = frappe.get_doc("Booking Entry", booking_entry)

    # Optional: validate customer matches
    if booking.customer != customer:
        return {
            "status": "failed",
            "message": "Customer mismatch"
        }

    return {
        "status": "success",
        "security_document_status": booking.security_document_status
    }



def send_custom_sms(phone, message, template_id):

    sms_settings = frappe.get_doc("SMS Settings")

    payload = {
        sms_settings.receiver_parameter: phone,
        sms_settings.message_parameter: message,
        "template_id": template_id
    }

    # Add configured parameters
    for row in sms_settings.parameters:
        payload[row.parameter] = row.value

    headers = {
        "Content-Type": "application/json"
    }

    response = requests.post(
        sms_settings.sms_gateway_url,
        json=payload,
        headers=headers,
        timeout=30
    )

    response.raise_for_status()

    return response.json()