import frappe
from frappe.model.document import Document

class BookingEntry(Document):
    pass

@frappe.whitelist()
def create_booking_entry(doc, method):
    # quotation_name = doc.name

    # existing_booking_entry = frappe.db.exists("Booking Entry", {
    #     "quotation": quotation_name,
    #     "docstatus": 1
    # })

    # if not existing_booking_entry:
    #     sales_order = frappe.new_doc("Sales Order")
    #     sales_order.customer = doc.party_name
    #     sales_order.delivery_date = doc.custom_rental_to_date or frappe.utils.nowdate()
    #     sales_order.custom_rental_from_date_ = doc.custom_rental_from_date
    #     sales_order.custom_actual_to_date = doc.custom_actual_to_date
    #     sales_order.custom_rental_to_date = doc.custom_rental_to_date

    #     for item in doc.custom_rental_items:
    #         sales_order.append("custom_rental_items", {
    #             "rental_item_id": item.rental_item_id,
    #             "item_name": item.item_name,
    #             "quantity": item.quantity,
    #             "pricelist_name": item.pricelist_name,
    #             "price": item.price,
    #             "amount": item.amount
    #         })
    #     for item in doc.items:
    #         sales_order.append("items", {
    #             "item_code": item.item_code,
    #             "qty": item.qty,
    #             "rate": item.rate,
    #             "amount": item.amount,
    #             "delivery_date": doc.custom_rental_to_date
                
    #         })

    #     sales_order.insert(ignore_permissions=True)
    #     sales_order.submit()

    #     booking_entry = frappe.new_doc("Booking Entry")
    #     booking_entry.customer = doc.party_name
    #     booking_entry.rental_from_date = doc.custom_rental_from_date
    #     booking_entry.rental_to_date = doc.custom_rental_to_date
    #     booking_entry.actual_to_date = doc.custom_actual_to_date
    #     booking_entry.status = "Reserved"
    #     booking_entry.quotation = quotation_name
    #     booking_entry.sales_order = sales_order.name

    #     for item in doc.custom_rental_items:
    #         booking_entry.append("rental_items", {
    #             "rental_item_id": item.rental_item_id,
    #             "item_name": item.item_name,
    #             "pricelist_name": item.pricelist_name,
    #             "price": item.price,
    #             "quantity": item.quantity,
    #             "amount": item.amount
    #         })

    #     booking_entry.insert(ignore_permissions=True)
    #     booking_entry.submit()

    #     frappe.msgprint(f"Booking Entry {booking_entry.name} created successfully along with Sales Order {sales_order.name}.")
        pass


