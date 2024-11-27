import frappe
from frappe.model.document import Document

class BookingEntry(Document):
    pass

@frappe.whitelist()
def create_booking_entry(quotation_name,event):
    if not quotation_name:
        return {"error": "Quotation name is required."}

    quotation = frappe.get_doc("Quotation", quotation_name)
    if not quotation:
        return {"error": f"Quotation {quotation_name} not found."}

    sales_order = frappe.new_doc("Sales Order")
    sales_order.customer = quotation.party_name
    sales_order.delivery_date = quotation.custom_rental_to_date or frappe.utils.nowdate()

    for item in quotation.custom_rental_items:
        sales_order.append("items", {
            "item_code": item.rental_item_id,
            "item_name": item.item_name,
            "qty": item.quantity,
            "rate": item.price,
            "amount": item.amount
        })

    sales_order.insert(ignore_permissions=True)
    sales_order.submit()

    booking_entry = frappe.new_doc("Booking Entry")

    booking_entry.customer = quotation.party_name
    booking_entry.rental_from_date = quotation.custom_rental_from_date
    booking_entry.rental_to_date = quotation.custom_rental_to_date
    booking_entry.actual_to_date = quotation.custom_actual_to_date
    booking_entry.status = "Reserved"
    booking_entry.quotation = quotation.name
    booking_entry.sales_order = sales_order.name  

    for item in quotation.custom_rental_items:
        booking_entry.append("rental_items", {
            "rental_item_id": item.rental_item_id,
            "item_name": item.item_name,
            "pricelist_name": item.pricelist_name,
            "price": item.price,
            "quantity": item.quantity,
            "amount": item.amount
        })

    booking_entry.insert(ignore_permissions=True)
    booking_entry.submit()

    return {
        "success": f"Booking Entry {booking_entry.name} created successfully.",
        "sales_order": sales_order.name
    }



