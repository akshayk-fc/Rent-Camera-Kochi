import frappe

def update_booking_entry_status(doc, method):
    if doc.custom_booking_entry:
        try:
            frappe.db.set_value(
                "Booking Entry",
                doc.custom_booking_entry,
                "status",
                "Rented"
            )
            frappe.db.commit()
            frappe.msgprint(
                msg=f'Booking Entry {doc.custom_booking_entry} status updated to "Rented".',
                title="Status Updated",
                indicator="green"
            )
        except Exception as e:
            frappe.throw(f"Failed to update Booking Entry status: {str(e)}")
