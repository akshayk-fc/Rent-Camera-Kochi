import frappe
import json
from frappe.model.document import Document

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


