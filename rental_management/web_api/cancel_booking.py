import frappe
@frappe.whitelist(allow_guest=True)
def cancel_booking_entry(booking_entry_name):
    booking_entry = frappe.get_doc('Booking Entry', booking_entry_name)
    sales_order_booking = booking_entry.sales_order
   

    payment_entries = frappe.get_list('Payment Entry', filters={'custom_booking_entry': booking_entry_name}, fields=['name'])
    for payment_entry in payment_entries:
        payment_entry_doc = frappe.get_doc('Payment Entry', payment_entry.name)
        if payment_entry_doc.docstatus == 1:  # Ensure it's submitted before canceling
            payment_entry_doc.cancel()
            frappe.db.set_value('Payment Entry', payment_entry.name, 'docstatus', 2)
    
    
    if sales_order_booking:
        frappe.db.set_value('Booking Entry', booking_entry_name, 'sales_order', None)
        sales_order_doc = frappe.get_doc('Sales Order', sales_order_booking)
        sales_order_doc.cancel()
        frappe.db.set_value('Sales Order', sales_order_booking, 'docstatus', 2)
    booking_entry = frappe.get_doc('Booking Entry', booking_entry_name)
    booking_entry.status = 'Returned' 
    booking_entry.docstatus = 2  
    booking_entry.save()
    frappe.db.commit()

    return True 


# @frappe.whitelist(allow_guest=True)
# def cancel_booking_entry(booking_entry_name):
#     booking_entry = frappe.get_doc('Booking Entry', booking_entry_name)
#     sales_order_booking = booking_entry.sales_order
#     if booking_entry.payment_entry:
#         payment_entry_name = booking_entry.payment_entry
#         frappe.db.set_value('Payment Entry', payment_entry_name, 'reference_name', None)
#         frappe.db.set_value('Booking Entry', booking_entry_name, 'payment_entry', None)
#         payment_entry_doc = frappe.get_doc('Payment Entry', payment_entry_name)
#         payment_entry_doc.cancel()
#     if sales_order_booking:
#         frappe.db.set_value('Booking Entry', booking_entry_name, 'sales_order', None)
#         sales_order_doc = frappe.get_doc('Sales Order', sales_order_booking)
#         sales_order_doc.cancel()
#         frappe.db.set_value('Sales Order', sales_order_booking, 'docstatus', 2)
#     booking_entry = frappe.get_doc('Booking Entry', booking_entry_name)
#     booking_entry.status = 'Returned' 
#     booking_entry.docstatus = 2  
#     booking_entry.save()
#     frappe.db.commit()

#     return True


