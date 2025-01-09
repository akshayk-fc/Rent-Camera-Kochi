frappe.ui.form.on('Rental Security Document Type', {
    document_attachment: function (frm, cdt, cdn) {
        const row = frappe.get_doc(cdt, cdn);

        
        if (row.document_attachment) {
            frappe.model.set_value(cdt, cdn, 'status', 'Open');
        } else {
            frappe.model.set_value(cdt, cdn, 'status', 'Not open');
        }

        
        frm.dirty = true;
    }
});


frappe.ui.form.on('Sales Invoice', {
    before_insert: function (frm) {
        
        if (frm.doc.items && frm.doc.items.length > 0) {
            const sales_order = frm.doc.items[0].sales_order; 
            if (sales_order) {
                frappe.db.get_value('Sales Order', sales_order, 'custom_booking_entry', function (value) {
                    if (value && value.custom_booking_entry) {
                        frm.set_value('custom_booking_entry', value.custom_booking_entry);
                    }
                });
            }
        }
    }
});