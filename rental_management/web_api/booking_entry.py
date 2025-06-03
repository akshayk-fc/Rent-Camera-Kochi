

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
def get_reserved_booking_entries_by_items(item_names, rental_from_date, actual_to_date):
    try:
        if isinstance(item_names, str):
            import json
            item_names = json.loads(item_names)

        if not isinstance(item_names, list):
            return {
                "status": "error",
                "message": "Invalid input format for item_names. It should be a list."
            }

        result = []

        for item_name in item_names:
            booking_entries = frappe.get_all(
                "Booking Entry",  
                filters={
                    "status": "Reserved",
                    "rental_from_date": ["<=", actual_to_date],  
                    "actual_to_date": [">=", rental_from_date]  
                },
                fields=["name", "customer", "rental_from_date", "actual_to_date", "custom_mobile_number"],  
                as_list=False
            )

            for entry in booking_entries:
                booking_entry_name = entry.get("name")
                customer = entry.get("customer")
                rental_from_date = entry.get("rental_from_date")
                rental_to_date = entry.get("actual_to_date")
                custom_mobile_number = entry.get("custom_mobile_number")
                
                rental_items = frappe.get_all(
                    "Booking details Table",  # Child table name
                    filters={"parent": booking_entry_name},
                    fields=["item_name"]
                )

                if any(item.get("item_name") == item_name for item in rental_items):
                    result.append({
                        "booking_entry": booking_entry_name,
                        "customer": customer,
                        "rental_from_date": rental_from_date,
                        "actual_to_date": rental_to_date,
                        "custom_mobile_number": custom_mobile_number,
                        "rental_items": [{"item_name": item_name}]
                    })

        return {
            "status": "success",
            "data": result
        }

    except Exception as e:
        frappe.log_error(frappe.get_traceback(), "Fetch Reserved Booking Entries by Multiple Items Error")
        return {
            "status": "error",
            "message": f"An unexpected error occurred: {str(e)}"
        }





@frappe.whitelist(allow_guest=True)
def get_booking_entries_with_financial_details():
   """
   Fetch all booking entries along with their associated financial details, payment statuses, and rental items.
   """
   from datetime import datetime, timedelta


   today = datetime.now().date()
   tomorrow = today + timedelta(days=1)


   query = """
       SELECT
           be.name AS booking_entry,
           be.customer,
           be.rental_from_date,
           be.rental_to_date,
           be.actual_to_date,
           be.status AS booking_status,
           si.name AS sales_invoice,
           si.posting_date AS invoice_date,
           si.grand_total AS invoice_amount,
           si.outstanding_amount AS invoice_outstanding,
           si.status AS invoice_status
       FROM
           `tabBooking Entry` be
       LEFT JOIN
           `tabSales Invoice` si
       ON
           si.custom_booking_entry = be.name
       ORDER BY
           be.name, si.posting_date ASC
   """
   results = frappe.db.sql(query, as_dict=True)


   booking_data = {}
   for row in results:
       booking_entry = row['booking_entry']
       if booking_entry not in booking_data:
          
           rental_from_date = row.get('rental_from_date')
           actual_to_date = row.get('actual_to_date')


           if rental_from_date:
               rental_from_date = rental_from_date.date() if isinstance(rental_from_date, datetime) else rental_from_date
           if actual_to_date:
               actual_to_date = actual_to_date.date() if isinstance(actual_to_date, datetime) else actual_to_date


           date_status = "Unknown" 


          
           if rental_from_date and actual_to_date:
               if actual_to_date == today:
                   date_status = "Due Today" 
               elif actual_to_date == tomorrow:
                   date_status = "Due Tomorrow" 
               elif rental_from_date <= today <= actual_to_date:
                   date_status = "Active" 
               elif today < rental_from_date:
                   date_status = "Upcoming" 
               elif today > actual_to_date:
                   date_status = "Overdue" 
           elif not rental_from_date:
               date_status = "No Rental From Date"
           elif not actual_to_date:
               date_status = "No Actual To Date"


           rental_items = frappe.get_all(
               "Booking details Table",
               filters={"parent": booking_entry},
               fields=["rental_item_id", "item_name", "pricelist_name", "price", "quantity", "amount"]
           )


           booking_data[booking_entry] = {
               'booking_entry': booking_entry,
               'customer': row['customer'],
               'rental_from_date': rental_from_date,
               'rental_to_date': row['rental_to_date'],
               'actual_to_date': actual_to_date,
               'booking_status': row['booking_status'],
               'date_status': date_status, 
               'sales_invoices': [],
               'rental_items': rental_items,
               'total_agreement_amount': 0.0,
               'amount_received': 0.0,
               'pending_amount': 0.0,
               'payment_status': 'Pending'
           }


       if row['sales_invoice']:
           booking_data[booking_entry]['sales_invoices'].append({
               'sales_invoice': row['sales_invoice'],
               'invoice_date': row['invoice_date'],
               'invoice_amount': row['invoice_amount'],
               'invoice_outstanding': row['invoice_outstanding'],
               'invoice_status': row['invoice_status']
           })


           invoice_amount = row['invoice_amount'] or 0.0
           outstanding_amount = row['invoice_outstanding'] or 0.0
           amount_received = invoice_amount - outstanding_amount


           booking_data[booking_entry]['total_agreement_amount'] += invoice_amount
           booking_data[booking_entry]['amount_received'] += amount_received


   for entry in booking_data.values():
       entry['pending_amount'] = entry['total_agreement_amount'] - entry['amount_received']
       if entry['pending_amount'] == 0 and entry['total_agreement_amount'] > 0:
           entry['payment_status'] = 'Fully Paid'
       elif entry['amount_received'] > 0:
           entry['payment_status'] = 'Partially Paid'
       else:
           entry['payment_status'] = 'Pending'


   return list(booking_data.values())




#warehouse filter in return screen
@frappe.whitelist(allow_guest=True)
def warehouse_filtering():
    warehouses = frappe.get_all(
        "Warehouse",
        fields=["name"]
    )

    warehouse_list = [{"warehouse_id": warehouse["name"],"warehouse": warehouse["name"]} for warehouse in warehouses]

    return {"status_code": 200, "warehouses": warehouse_list}



