frappe.ui.form.on('Quotation', {
    validate: function (frm) {
        
        if (frm.doc.custom_rental_from_date) {
            
            if (frm.doc.custom_rental_to_date && frm.doc.custom_rental_from_date > frm.doc.custom_rental_to_date) {
                frappe.throw(__('Rental From Date must be before Rental To Date.'));
            }

            
            if (frm.doc.custom_actual_to_date && frm.doc.custom_rental_from_date > frm.doc.custom_actual_to_date) {
                frappe.throw(__('Rental From Date must be before Actual To Date.'));
            }
        }

        
        if (frm.doc.custom_actual_to_date) {
            
            if (frm.doc.custom_rental_to_date && frm.doc.custom_actual_to_date > frm.doc.custom_rental_to_date) {
                frappe.throw(__('Actual To Date must be before or the same as Rental To Date.'));
            }
        }
    },

    
    refresh: function(frm) {
        
    }
}); 





frappe.ui.form.on('Booking Details', {
    custom_rental_items: function(frm, cdt, cdn) {
        let row = locals[cdt][cdn];  
        
        
        
        if (row.price && row.quantity) {
            let amount = row.price * row.quantity; 
            
            
            
            frappe.model.set_value(cdt, cdn, 'amount', amount);
        }
    },

    rental_item_id: function (frm, cdt, cdn) {
        var child = locals[cdt][cdn];
        

        
        if (child.rental_item_id) {
            
            frappe.db.get_value('Item', child.rental_item_id, 'item_name', function(r) {
                if (r && r.item_name) {
                    
                    frappe.model.set_value(cdt, cdn, 'item_name', r.item_name);
                }
            });
        } else {
            
            frappe.model.set_value(cdt, cdn, 'item_name', '');
        }

        
        if (child.rental_item_id && frm.doc.pricelist_name) {
            frappe.call({
                method: 'frappe.client.get',
                args: {
                    doctype: 'Item Price',
                    filters: {
                        item_code: child.rental_item_id,        
                        price_list: frm.doc.pricelist_name      
                    },
                    fields: ['price_list_rate']  
                },
                callback: function (data) {
                    if (data.message) {
                        
                        frappe.model.set_value(cdt, cdn, 'price', data.message.price_list_rate);
                    } else {
                        
                        frappe.msgprint(__('No price found for this item in the selected pricelist.'));
                    }
                }
            });
        }
    },
    

    pricelist_name: function (frm, cdt, cdn) {
        var child = locals[cdt][cdn];

        
        if (child.rental_item_id && child.pricelist_name) {
            frappe.call({
                method: 'frappe.client.get',
                args: {
                    doctype: 'Item Price',
                    filters: {
                        item_code: child.rental_item_id,        
                        price_list: child.pricelist_name        
                    },
                    fields: ['price_list_rate']  
                },
                callback: function (data) {
                    if (data.message) {
                        
                        frappe.model.set_value(cdt, cdn, 'price', data.message.price_list_rate);
                    } else {
                        
                        frappe.msgprint(__('No price found for this item in the selected pricelist.'));
                    }
                }
            });
        }
    },
    quantity: function (frm, cdt, cdn) {
        let child = locals[cdt][cdn];
        
        if (child.price && child.quantity) {
            
            let amount = child.price * child.quantity;

            
            frappe.model.set_value(cdt, cdn, 'amount', amount);
        } else {
           
            frappe.model.set_value(cdt, cdn, 'amount', 0);
        }
    },

   
    price: function (frm, cdt, cdn) {
        let child = locals[cdt][cdn];

        if (child.price && child.quantity) {
            
            let amount = child.price * child.quantity;

            
            frappe.model.set_value(cdt, cdn, 'amount', amount);
        } else {
           
            frappe.model.set_value(cdt, cdn, 'amount', 0);
        }
    }
});



















