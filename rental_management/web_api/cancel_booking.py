import frappe

@frappe.whitelist(allow_guest=True)
def cancel_booking_entry(booking_entry_name):
    booking_entry = frappe.get_doc('Booking Entry', booking_entry_name)
    sales_order_booking = booking_entry.sales_order
    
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