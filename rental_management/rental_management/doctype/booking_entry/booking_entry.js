// Copyright (c) 2024, nakul@faircodetech.com and contributors
// For license information, please see license.txt

frappe.ui.form.on("Booking Entry", {
	refresh(frm) {
        if (frm.doc.docstatus === 1) {
            frm.add_custom_button(__('Add Payment'), function() {
                frappe.call({
                    method: "rental_management.rental_management.paymententry.create_payment_entry",
                    args: {
                        booking_id: frm.doc.name
                    },
                    callback: function(response) {
                        if (response.message) {
                            frappe.msgprint(__('Payment Entry {0} has been created.', [response.message]));
                            frappe.set_route("Form", "Payment Entry", response.message);
                        } else {
                            frappe.msgprint(__('Error creating Payment Entry.'));
                        }
                    }
                });
            });
        }
 

	},
});
