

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





@frappe.whitelist(allow_guest=True)
def get_reserved_booking_entries_by_item(item_name, rental_from_date, actual_to_date):
    try:
        # Fetch all Booking Entries with status "Reserved" and within the given date range
        booking_entries = frappe.get_all(
            "Booking Entry",  # Parent Doctype
            filters={
                "status": "Reserved",
                "rental_from_date": ["<=", actual_to_date],  # Ensure the booking starts before or on the given end date
                "actual_to_date": [">=", rental_from_date]   # Ensure the booking ends after or on the given start date
            },
            fields=["name", "customer", "rental_from_date", "actual_to_date", "custom_mobile_number"],  # Include custom_mobile_number
            as_list=False
        )

        # List to hold the results
        result = []

        # Loop through each booking entry to fetch corresponding item_name from the child table
        for entry in booking_entries:
            booking_entry_name = entry.get("name")
            customer = entry.get("customer")  # Customer for this booking entry
            rental_from_date = entry.get("rental_from_date")  # rental_from_date from Booking Entry
            rental_to_date = entry.get("actual_to_date")  # rental_to_date from Booking Entry
            custom_mobile_number = entry.get("custom_mobile_number")  # Fetch custom_mobile_number directly

            # Fetch items from the 'Booking Details Table' child table where item_name matches the passed argument
            rental_items = frappe.get_all(
                "Booking details Table",  # Child table name
                filters={"parent": booking_entry_name},
                fields=["item_name"]  # Fetch item_name from the child table
            )

            # Filter the child table items to include only those that match the passed item_name
            filtered_items = [
                {"item_name": item.get("item_name")}
                for item in rental_items
                if item.get("item_name") == item_name
            ]

            # If filtered items exist, add this booking entry to the result
            if filtered_items:
                result.append({
                    "booking_entry": booking_entry_name,
                    "customer": customer,
                    "rental_from_date": rental_from_date,
                    "actual_to_date": rental_to_date,
                    "custom_mobile_number": custom_mobile_number,  # Include the custom_mobile_number field
                    "rental_items": filtered_items  # Include all matching item_names
                })

        # If no matching records are found, return an error message
        if not result:
            return {
                "status": "error",
                "message": _(
                    "No Booking Entries with status 'Reserved' found for item '{}' within the specified date range.".format(item_name)
                )
            }

        # Return the results
        return {
            "status": "success",
            "data": result
        }

    except Exception as e:
        frappe.log_error(frappe.get_traceback(), "Fetch Reserved Booking Entries by Item Error")
        return {
            "status": "error",
            "message": f"An unexpected error occurred: {str(e)}"
        }
