import frappe
import json
from frappe.model.document import Document
from frappe import _ 

@frappe.whitelist(allow_guest=True)
def create_quotation(customer=None, booking_details=None, quantity = 0 ):
    if not frappe.db.exists("Customer", customer):
        return {"error": f"Customer {customer} not found."}

    if isinstance(booking_details, str):
        try:
            booking_details = json.loads(booking_details)
        except json.JSONDecodeError:
            return {"error": "Invalid booking_details format."}

    if not isinstance(booking_details, list) or not all(isinstance(item, dict) for item in booking_details):
        return {"error": "Invalid booking_details format. Expected a list of dictionaries."}

    # Validate that all items have a non-zero quantity
    for item in booking_details:
        if item.get('quantity', 0) <= 0:
            return {"error": f"Item {item.get('item_name', 'unknown')} must have a quantity greater than zero."}

    existing_quotation = frappe.get_all(
        "Quotation",
        filters={"party_name": customer, "status": "Draft"},
        fields=["name"]
    )
    
    if existing_quotation:
        quotation = frappe.get_doc("Quotation", existing_quotation[0]["name"])
    else:
        quotation = frappe.new_doc("Quotation")
        quotation.update({
            "party_name": customer,
            "status": "Draft",
        })

    for item in booking_details:
        existing_item = next(
            (i for i in quotation.custom_rental_items if i.rental_item_id == item.get('rental_item_id')),
            None
        )
        if existing_item:
            existing_item.quantity += item.get('quantity', 0)
            existing_item.amount = existing_item.quantity * item.get('price', existing_item.price)
        else:
            quotation.append("custom_rental_items", {
                "rental_item_id": item.get('rental_item_id'),
                "item_name": item.get('item_name'),
                "pricelist_name": item.get('pricelist_name'),
                "price": item.get('price'),
                "quantity": item.get('quantity'),
                "amount": item.get('amount')
            })

    total_amount = sum(item.amount for item in quotation.custom_rental_items)
    rental_service_item = next((i for i in quotation.items if i.item_code == "Rental Services"), None)
    if rental_service_item:
        rental_service_item.rate = total_amount
    else:
        quotation.append("items", {
            "item_code": "Rental Services",
            "item_name": "Rental Services",
            "qty": 1,
            "rate": total_amount
        })

    try:
        quotation.save(ignore_permissions=True)
        return {"quotation_name": quotation.name}
    except Exception as e:
        return {"error": f"Failed to save Quotation: {str(e)}"}
    

@frappe.whitelist(allow_guest=True)
def get_customer_draft_quotations(customer_name):

    if not customer_name:
        return {"error": "Customer name is required."}

    if not frappe.db.exists("Customer", customer_name):
        return {"error": f"Customer '{customer_name}' does not exist."}

    quotations = frappe.get_all(
        "Quotation",
        filters={
            "party_name": customer_name,
            "status": "Draft"
        },
        fields=[
            "name", 
            "transaction_date", 
            "total", 
            "status", 
            "custom_rental_from_date", 
            "custom_rental_to_date", 
            "custom_actual_to_date"
        ],
        order_by="transaction_date desc"
    )
    for quotation in quotations:
        custom_rental_items = frappe.get_all(
            "Booking Details",
            filters={"parent": quotation["name"]},
            fields=[
                "rental_item_id", 
                "item_name", 
                "pricelist_name", 
                "price", 
                "quantity", 
                "amount"
            ]
        )
        for item in custom_rental_items:
            item_details = frappe.get_value(
                "Item", 
                {"name": item["rental_item_id"]}, 
                ["brand", "image"], 
                as_dict=True
            )
            item["brand"] = item_details.get("brand") if item_details else None
            item["image"] = item_details.get("image") if item_details else None

        quotation["custom_rental_items"] = custom_rental_items

    return {"quotations": quotations}

@frappe.whitelist(allow_guest=True)
def submit_quotation(quotation_name):
    try:
        # Check if the Quotation exists
        if not frappe.db.exists("Quotation", quotation_name):
            return {"error": f"Quotation '{quotation_name}' does not exist."}

        quotation = frappe.get_doc("Quotation", quotation_name)

        # Ensure the Quotation is in Draft state
        if quotation.docstatus != 0:
            return {"error": f"Quotation '{quotation_name}' is not in Draft state and cannot be submitted."}

        # Ensure the user has write permission for the Quotation
        if not frappe.has_permission("Quotation", "write"):
            return {"error": _("You do not have permission to submit this Quotation.")}

        # Submit the Quotation
        quotation.submit()

        # Fetch existing Sales Order linked to the Quotation
        sales_orders = frappe.get_all("Sales Order", filters={"quotation": quotation_name}, fields=["name"])

        if not sales_orders:
            # Create a new Sales Order if none exists
            sales_order = frappe.get_doc({
                "doctype": "Sales Order",
                "customer": quotation.party_name,
                "delivery_date": quotation.custom_rental_from_date,
                "quotation": quotation_name,  # Add the quotation link
                "items": [],  # Initialize the items array
                "custom_rental_items": []  # Initialize custom rental items
            })

            # Add items from the Quotation to the Sales Order
            for item in quotation.items:
                sales_order.append("items", {
                    "item_code": item.item_code,
                    "item_name": item.item_name,
                    "qty": item.qty,
                    "rate": item.rate,
                    "amount": item.amount
                })

            # Insert and submit the Sales Order
            sales_order.insert(ignore_permissions=True)
            sales_order.submit()
        else:
            # If the Sales Order already exists, fetch it
            sales_order = frappe.get_doc("Sales Order", sales_orders[0]["name"])

        # Create a new Booking Entry
        booking_entry = frappe.get_doc({
            "doctype": "Booking Entry",
            "customer": quotation.party_name,
            "quotation": quotation.name,
            "sales_order": sales_order.name,  # Link the Sales Order
            "booking_items": []  # Initialize the booking items
        })

        # Add custom rental items from the Quotation to the Booking Entry
        for custom_item in quotation.custom_rental_items:
            booking_entry.append("booking_items", {
                "rental_item_id": custom_item.rental_item_id,
                "item_name": custom_item.item_name,
                "quantity": custom_item.quantity,
                "amount": custom_item.amount
            })

        # Insert the Booking Entry
        booking_entry.insert(ignore_permissions=True)

        # Return success message with Sales Order and Booking Entry names
        return {
            "message": f"Quotation '{quotation_name}' has been submitted, a Sales Order and Booking Entry have been created.",
            "sales_order_name": sales_order.name,
            "booking_entry_name": booking_entry.name
        }

    except Exception as e:
        # Log error and return error message
        frappe.log_error(frappe.get_traceback(), "Process Quotation Error")
        return {"error": f"An error occurred: {str(e)}"}



@frappe.whitelist(allow_guest=True)
def delete_quotation(customer):
    if not customer:
        return {"error": "Customer is required to clear the cart and delete the quotation."}

    try:
        if not frappe.db.exists("Customer", customer):
            return {"error": f"Customer '{customer}' does not exist."}

        quotations = frappe.get_all(
            "Quotation",
            filters={"party_name": customer, "status": "Draft"},
            fields=["name"],
            order_by="creation desc"
        )

        if not quotations:
            return {"message": f"No draft quotations found for Customer '{customer}'."}

        for quotation in quotations:
            frappe.delete_doc("Quotation", quotation["name"], ignore_permissions=True)

        return {"success": f"All draft quotations for Customer '{customer}' have been deleted successfully."}

    except Exception as e:
        frappe.log_error(frappe.get_traceback(), "Clear Cart and Delete Quotation Error")
        return {"error": f"An error occurred: {str(e)}"}




