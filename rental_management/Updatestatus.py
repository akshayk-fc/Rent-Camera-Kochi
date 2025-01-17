import frappe
from frappe.utils import nowdate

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


def create_stock_entry_on_sales_invoice_submit(doc, method):
    if not doc.custom_rental_items:  
        return

    stock_entry = frappe.new_doc('Stock Entry')
    stock_entry.stock_entry_type = 'Material Transfer'
    stock_entry.posting_date = nowdate()
    stock_entry.from_warehouse = 'Stores - RAC'
    stock_entry.to_warehouse = 'Stock Transfers - RAC'
    
    for rental_item in doc.custom_rental_items:
        
        subitems = frappe.get_all(
            "Product Bundle Item",
            filters={"parent": rental_item.get("rental_item_id")},
            fields=["item_code", "qty"]
        )

        if subitems:
            
            for subitem in subitems:
                stock_entry.append('items', {
                    'item_code': subitem["item_code"],  
                    'qty': subitem["qty"] * rental_item.get("quantity"), 
                    'uom': 'Nos',  
                    'rate': rental_item.get("price") / len(subitems),  
                    'amount': (rental_item.get("price") / len(subitems)) * (subitem["qty"] * rental_item.get("quantity")),
                    's_warehouse': 'Stores - RAC',
                    't_warehouse': 'Stock Transfers - RAC',
                    'allow_zero_valuation_rate': 1
                })

    stock_entry.insert()
    stock_entry.submit()
