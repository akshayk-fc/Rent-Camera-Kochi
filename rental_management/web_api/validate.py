import frappe


@frappe.whitelist()
def warehouse_validate(doc,method=None):
    if doc.custom_is_customer_warehouse :
        if frappe.db.exists('Warehouse',{'custom_is_customer_warehouse':1}):
            frappe.throw('Customer Warehouse Already Exists') 