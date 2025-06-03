import frappe
from frappe import _



# @frappe.whitelist()
# def get_customers():
#     """Fetch list of customers with their mobile numbers."""
#     if not frappe.db.exists("DocType", "Customer"):
#         frappe.throw("Customer Doctype does not exist", frappe.DoesNotExistError)
    
#     customers = frappe.db.get_all("Customer", fields=["name", "customer_name", "mobile_no"])
#     return customers

# @frappe.whitelist(allow_guest=True)
# def get_booking_entries(customer_name):
#     """Fetch Booking Entry details for the selected customer."""
#     if not frappe.db.exists("DocType", "Booking Entry"):
#         frappe.throw("Booking Entry Doctype does not exist", frappe.DoesNotExistError)

#     bookings = frappe.db.get_all(
#         "Booking Entry",  
#         filters={"customer": customer_name},  
#         fields=["name", "total_agreement", "advance_amount", "balance_amount"]
#     )
#     return bookings


# @frappe.whitelist()
# def get_customers():
#     """
#     Fetch unique customer names from Booking Entry.
#     """
#     customers = frappe.get_all("Booking Entry", 
#                                filters={}, 
#                                distinct=True, 
#                                pluck="customer")
    
#     return {"customers": customers}

# @frappe.whitelist()
# def get_bookings_by_customer(customer_name):
#     """
#     Fetch booking details for a selected customer.
#     """
#     if not customer_name:
#         return {"error": _("Customer name is required.")}

#     bookings = frappe.get_all("Booking Entry", 
#                               filters={"customer": customer_name}, 
#                               fields=["name", "customer", "model_name", 
#                                       "total_agreement", "advance_amount", 
#                                       "balance_amount", "rental_status"])
    
#     return {"bookings": bookings}

# @frappe.whitelist(allow_guest=True)
# def customer_list():
#     cus_name=[]
#     cus_phoneno=[]
#     cus_list=frappe.db.get_all("Customer",fields=["*"])       
#     frappe.local.response['customers']=cus_list
#     for i in cus_list:
#         cus_name.append(i.customer_name)                         
#         if i.get('mobile_no'):
#             cus_phoneno.append(i.mobile_no)   

@frappe.whitelist(allow_guest=True)
def get_booking_entries_with_financial_details(customer=None):
    """
    Fetch all booking entries along with their associated financial details, payment statuses, and rental items,
    optionally filtered by the specified customer.
    """
    from datetime import datetime, timedelta

    today = datetime.now().date()
    tomorrow = today + timedelta(days=1)

    # Base query for fetching booking entries with financial details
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
    """

    # If a customer is provided, add a filter for the customer in the query
    if customer:
        query += " WHERE be.customer = %s"
    
    query += " ORDER BY be.name, si.posting_date ASC"

    # Execute the query and fetch results
    results = frappe.db.sql(query, (customer,) if customer else (), as_dict=True)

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
                'actual_to_date': row['actual_to_date'],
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


def customers():
    cus = frappe.get_all("Booking Entry", fields=["customer"], distinct=True) 
    frappe.local.response['customers'] = cus

#warehouse filter in return screen
@frappe.whitelist(allow_guest=True)
def warehouse_filtering():
    warehouses = frappe.get_all(
        "Warehouse",
        fields=["name"]
    )

    warehouse_list = [{"warehouse_id": warehouse["name"],"warehouse": warehouse["name"]} for warehouse in warehouses]

    return {"status_code": 200, "warehouses": warehouse_list}
