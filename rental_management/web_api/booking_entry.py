

# import frappe
# from frappe import _

# @frappe.whitelist(allow_guest=True)
# def get_booking_entry_details(booking_entry_name):
#     """
#     Fetch all details of a specific Booking Entry doctype record along with customer details.
#     """
#     try:
#         # Validate the input
#         if not booking_entry_name:
#             return {"error": _("Booking Entry name is required.")}

#         # Fetch the Booking Entry record
#         booking_entry = frappe.get_doc("Booking Entry", booking_entry_name)

#         # Serialize the record into a dictionary
#         booking_entry_details = booking_entry.as_dict()

#         # Get customer details if customer field exists in the Booking Entry
#         customer_details = {}
#         if booking_entry.get("customer"):
#             customer = frappe.get_doc("Customer", booking_entry.customer)
#             customer_details = customer.as_dict()

#         # Combine the booking entry and customer details
#         return {
#             "status": "success",
#             "data": {
#                 "booking_entry": booking_entry_details,
#                 "customer_details": customer_details
#             }
#         }
#     except frappe.DoesNotExistError:
#         return {"error": _("Booking Entry '{0}' does not exist.").format(booking_entry_name)}
#     except Exception as e:
#         frappe.log_error(frappe.get_traceback(), "Fetch Booking Entry Details Error")
#         return {"error": f"An error occurred: {str(e)}"}




# import frappe
# from frappe import _

# @frappe.whitelist(allow_guest=True)
# def get_booking_entry_details(booking_entry_name=None, item_name=None):
#     """
#     Fetch all details of a specific Booking Entry record.
#     Optionally, filter based on item name.
#     """
#     try:
#         if not booking_entry_name and not item_name:
#             return {"status": "error", "message": _("Either Booking Entry name or Item name is required.")}

#         # Fetch Booking Entry by name or item
#         if booking_entry_name:
#             booking_entry = frappe.get_doc("Booking Entry", booking_entry_name)
#         elif item_name:
#             booking_entry_name = frappe.db.get_value("Booking Entry", {"item": item_name, "status": "Reserved"}, "name")
#             if not booking_entry_name:
#                 return {"status": "error", "message": _("No Booking Entry found for item '{0}'").format(item_name)}
#             booking_entry = frappe.get_doc("Booking Entry", booking_entry_name)

#         # Serialize the record into a dictionary
#         booking_entry_details = booking_entry.as_dict()

#         # Fetch customer details if available
#         customer_details = {}
#         if booking_entry.get("customer"):
#             customer = frappe.get_doc("Customer", booking_entry.customer)
#             customer_details = customer.as_dict()

#         # Combine and return data
#         return {
#             "status": "success",
#             "data": {
#                 "booking_entry": booking_entry_details,
#                 "customer_details": customer_details or None
#             }
#         }

#     except frappe.DoesNotExistError:
#         return {"status": "error", "message": _("Booking Entry '{0}' does not exist.").format(booking_entry_name)}
#     except Exception as e:
#         frappe.log_error(frappe.get_traceback(), "Fetch Booking Entry Details Error")
#         return {"status": "error", "message": f"An unexpected error occurred: {str(e)}"}


# import frappe
# from frappe import _

# @frappe.whitelist(allow_guest=True)
# def get_booking_entry_details(booking_entry_name=None, item_name=None):
#     """
#     Fetch Booking Entry details by booking entry name or item name.
#     """
#     try:
#         if not booking_entry_name and not item_name:
#             return {"status": "error", "message": _("Either Booking Entry name or Item name is required.")}

#         # Fetch Booking Entry using the item_name if provided
#         if item_name and not booking_entry_name:
#             booking_entry_name = frappe.db.get_value(
#                 "Booking Entry",
#                 {"item": item_name, "status": "Reserved"},  # Adjust filters as per your use case
#                 "name"
#             )

        
#             if not booking_entry_name:
#                 return {"status": "error", "message": _("No Booking Entry found for item '{0}'").format(item_name)}

#         # Fetch the Booking Entry details
#         booking_entry = frappe.get_doc("Booking Entry", booking_entry_name)
#         booking_entry_details = booking_entry.as_dict()

#         # Fetch associated customer details if available
#         customer_details = {}
#         if booking_entry.get("customer"):
#             customer = frappe.get_doc("Customer", booking_entry.customer)
#             customer_details = customer.as_dict()

#         return {
#             "status": "success",
#             "data": {
#                 "booking_entry": booking_entry_details,
#                 "customer_details": customer_details or None,
#             }
#         }

#     except frappe.DoesNotExistError:
#         return {"status": "error", "message": _("Booking Entry '{0}' does not exist.").format(booking_entry_name)}
#     except Exception as e:
#         frappe.log_error(frappe.get_traceback(), "Fetch Booking Entry Details Error")
#         return {"status": "error", "message": f"An unexpected error occurred: {str(e)}"}



import frappe
from frappe import _

@frappe.whitelist(allow_guest=True)
def get_booking_entry_details(booking_entry_name=None, item_name=None):
    """
    Fetch Booking Entry details by booking entry name or item name.
    """
    try:
        if not booking_entry_name and not item_name:
            return {"status": "error", "message": _("Either Booking Entry name or Item name is required.")}

        # Fetch the Booking Entry using the item_name if provided
        if item_name and not booking_entry_name:
            # Fetch Booking Entry name using item_name from rental_item child table
            booking_entry_name = frappe.db.get_value(
                "Booking Entry",
                {"rental_items": ["item_name", "=", item_name], "status": "Reserved"},  # Filter using rental_items child table
                "name"
            )

            if not booking_entry_name:
                return {"status": "error", "message": _("No Booking Entry found for item '{0}'").format(item_name)}

        # Fetch the Booking Entry details
        booking_entry = frappe.get_doc("Booking Entry", booking_entry_name)
        booking_entry_details = booking_entry.as_dict()

        # Fetch associated customer details if available
        customer_details = {}
        if booking_entry.get("customer"):
            customer = frappe.get_doc("Customer", booking_entry.customer)
            customer_details = customer.as_dict()

        # Fetch rental items from the child table rental_item
        rental_items = []
        for item in booking_entry.rental_items:
            rental_items.append({
                "item_name": item.item_name,
                "price": item.price,
                "quantity": item.quantity,
                "amount": item.amount
            })

        return {
            "status": "success",
            "data": {
                "booking_entry": booking_entry_details,
                "customer_details": customer_details or None,
                "rental_items": rental_items
            }
        }

    except frappe.DoesNotExistError:
        return {"status": "error", "message": _("Booking Entry '{0}' does not exist.").format(booking_entry_name)}
    except Exception as e:
        frappe.log_error(frappe.get_traceback(), "Fetch Booking Entry Details Error")
        return {"status": "error", "message": f"An unexpected error occurred: {str(e)}"}

