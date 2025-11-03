import frappe
import random
from frappe.model.document import Document
from frappe.utils import now_datetime

class BookingEntry(Document):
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
    if not booking_entry.all_items_returned():
        frappe.throw("Please return all rental items before verifying the security document.")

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


# @frappe.whitelist()
# def cancel_booking_entry(booking_id):
#     """
#     Cancel a single booking entry and unlink all its related records:
#     - Unlink all connected Payment Entries
#     - Cancel connected Sales Order
#     - Update Booking Entry status to 'Cancelled'
#     """

#     result = {
#         'booking_entry': booking_id,
#         'success': False,
#         'payment_entries': [],
#         'sales_order': None
#     }

#     try:
#         booking = frappe.get_doc('Booking Entry', booking_id)
#         sales_order = booking.sales_order

#         payment_entries = frappe.get_all(
#             'Payment Entry',
#             filters={'custom_booking_entry': booking_id},
#             fields=['name', 'docstatus']
#         )

#         if payment_entries:
#             for entry in payment_entries:

#                 frappe.db.set_value('Payment Entry', entry['name'], 'custom_booking_entry', None)
#                 result['payment_entries'].append({
#                     'name': entry['name'],
#                     'status': 'Unlinked'
#                 })
#         else:
#             result['payment_entries'].append({
#                 'name': None,
#                 'status': 'No Payment Entries Found'
#             })

#         if sales_order:
#             try:
#                 sales_order_doc = frappe.get_doc('Sales Order', sales_order)
#                 if sales_order_doc.docstatus == 1:  
#                     sales_order_doc.cancel()
#                     result['sales_order'] = {
#                         'name': sales_order,
#                         'status': 'Cancelled'
#                     }
#                 else:
#                     result['sales_order'] = {
#                         'name': sales_order,
#                         'status': 'Not Submitted / Already Cancelled'
#                     }
#             except Exception as e:
#                 frappe.log_error(frappe.get_traceback(), f"Error cancelling Sales Order {sales_order}")
#                 result['sales_order'] = {
#                     'name': sales_order,
#                     'status': f'Error: {e}'
#                 }

#             frappe.db.set_value('Booking Entry', booking_id, 'sales_order', None)

#         booking.reload()
#         booking.status = 'Cancelled'
#         if booking.docstatus == 1:  
#             booking.cancel()
#         else:
#             booking.docstatus = 2
#             booking.save(ignore_permissions=True)

#         frappe.db.commit()
#         result['success'] = True

#     except Exception as e:
#         frappe.log_error(frappe.get_traceback(), f"Error cancelling booking entry {booking_id}")
#         result['error'] = str(e)

#     return result

@frappe.whitelist()
def cancel_booking_entry(booking_id):
    """
    Cancel a booking entry and its associated Sales Order and Quotation.
    Steps:
    1. Unlink Sales Order and Quotation from Booking Entry.
    2. Cancel Sales Order and Quotation.
    3. Update Booking Entry status to 'Cancelled'.
    """

    result = {
        'booking_entry': booking_id,
        'success': False,
        'sales_order': None,
        'quotation': None
    }

    try:
        booking = frappe.get_doc('Booking Entry', booking_id)
        sales_order = booking.sales_order
        quotation = booking.quotation
        if sales_order:
            frappe.db.set_value('Booking Entry', booking_id, 'sales_order', None)
        if quotation:
            frappe.db.set_value('Booking Entry', booking_id, 'quotation', None)

        frappe.db.commit()  

        #Cancel Sales Order
        if sales_order:
            try:
                sales_order_doc = frappe.get_doc('Sales Order', sales_order)
                if sales_order_doc.docstatus == 1:  
                    sales_order_doc.cancel()
                    result['sales_order'] = {
                        'name': sales_order,
                        'status': 'Cancelled'
                    }
                else:
                    result['sales_order'] = {
                        'name': sales_order,
                        'status': 'Not Submitted / Already Cancelled'
                    }
            except Exception as e:
                frappe.log_error(frappe.get_traceback(), f"Error cancelling Sales Order {sales_order}")
                result['sales_order'] = {
                    'name': sales_order,
                    'status': f'Error: {e}'
                }

        #cancel quotation
        if quotation:
            try:
                quotation_doc = frappe.get_doc('Quotation', quotation)
                if quotation_doc.docstatus == 1: 
                    #quotation_doc.cancel()
                    result['quotation'] = {
                        'name': quotation,
                        'status': 'Open'
                    }
                else:
                    result['quotation'] = {
                        'name': quotation,
                        'status': 'Not Submitted / Already Cancelled'
                    }
            except Exception as e:
                frappe.log_error(frappe.get_traceback(), f"Error cancelling Quotation {quotation}")
                result['quotation'] = {
                    'name': quotation,
                    'status': f'Error: {e}'
                }

        booking.reload()
        booking.status = 'Cancelled'
        booking.docstatus = 2
        booking.save(ignore_permissions=True)

        frappe.db.commit()

        if sales_order:
            frappe.db.set_value('Booking Entry', booking_id, 'sales_order', sales_order)
        if quotation:
            frappe.db.set_value('Booking Entry', booking_id, 'quotation', quotation)
        result['success'] = True

    except Exception as e:
        frappe.log_error(frappe.get_traceback(), f"Error cancelling booking entry {booking_id}")
        result['error'] = str(e)

    return result
