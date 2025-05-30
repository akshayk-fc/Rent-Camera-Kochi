import frappe
from frappe import _ 
from frappe.model.document import Document
from datetime import datetime
import math


@frappe.whitelist(allow_guest=True)
def price_list_qty(item_code, price_list, pickup_date, return_date):
    # Get the price rate
    rate = frappe.get_value("Item Price", {'item_code': item_code, 'price_list': price_list}, 'price_list_rate')

    # If no rate found, return early with a clear response
    if rate is None:
        frappe.local.response['rate'] = None
        frappe.local.response['error'] = "Price rate not found for the given item and price list"
        return

    # Set the rate in response
    frappe.local.response['rate'] = rate

    # Get the custom valid hour from Price List
    valid_time = frappe.get_value("Price List", {'name': price_list}, 'custom_valid_hour')

    try:
        valid_time = int(valid_time)
    except (TypeError, ValueError):
        frappe.local.response['error'] = "Invalid or missing 'custom_valid_hour' in Price List"
        return

    # Parse pickup and return dates
    try:
        from_date = datetime.strptime(pickup_date, '%Y-%m-%d %H:%M:%S')
        to_date = datetime.strptime(return_date, '%Y-%m-%d %H:%M:%S')
    except ValueError:
        frappe.local.response['error'] = "Invalid date format. Expected format: YYYY-MM-DD HH:MM:SS"
        return

    # Calculate rental duration in hours
    actual_time = (to_date - from_date).total_seconds() / 3600
    quantity = actual_time / valid_time
    rounded_qty = math.ceil(quantity)

    # Calculate total price
    tot_rate = rounded_qty * rate

    # Return results
    frappe.local.response['the total rate '] = tot_rate
    frappe.local.response['the quantity'] = rounded_qty
    

#rate and quantity based on actual return date
@frappe.whitelist(allow_guest=True)
def qty_return(item_code, price_list, pickup_date, actual_return_date):
    # Try to get the rate
    rate = frappe.get_value("Item Price", {'item_code': item_code, 'price_list': price_list}, 'price_list_rate')
    
    # If no rate found, return early with only 'rate': null and no exception
    if rate is None:
        frappe.local.response['rate'] = None
        frappe.local.response['error'] = "Price rate not found for the given item and price list"
        return

    # Add the rate to the response
    frappe.local.response['rate'] = rate

    # Get valid time for calculation
    valid_time = frappe.get_value("Price List", {'name': price_list}, 'custom_valid_hour')

    try:
        valid_time = int(valid_time)
    except (TypeError, ValueError):
        frappe.local.response['error'] = "Invalid or missing 'custom_valid_hour' in Price List"
        return

    # Parse dates
    try:
        from_date = datetime.strptime(pickup_date, '%Y-%m-%d %H:%M:%S')
        to_date = datetime.strptime(actual_return_date, '%Y-%m-%d %H:%M:%S')
    except ValueError:
        frappe.local.response['error'] = "Invalid date format. Expected format: YYYY-MM-DD HH:MM:SS"
        return

    # Calculate actual time in hours and quantity
    actual_time = (to_date - from_date).total_seconds() / 3600
    quantity = actual_time / valid_time
    rounded_qty = math.ceil(quantity)

    # Calculate total rate
    tot_rate = rounded_qty * rate

    # Add to response
    frappe.local.response['the total rate '] = tot_rate
    frappe.local.response['the quantity'] = rounded_qty