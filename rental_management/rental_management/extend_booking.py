import frappe
from frappe.model.document import Document
@frappe.whitelist(allow_guest=True)
# def customers(customer):
#     cus=frappe.get_all("Booking Entry",filters={'customer':customer})
#     frappe.local.response['customers']=cus

def extend_booking(booking_id):
    doc=frappe.get_doc("Booking Entry",booking_id)
    doc.actual_to_date
    item=doc.rental_items
    frappe.local.response['items']=item

