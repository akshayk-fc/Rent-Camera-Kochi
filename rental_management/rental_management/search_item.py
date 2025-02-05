import frappe

@frappe.whitelist(allow_guest=True)
def search(name):
   

    item=frappe.db.sql(
        """
        SELECT item_name,brand
        FROM `tabItem`
        WHERE item_name LIKE %s OR item_code LIKE %s
        """,
        (f"{name}%", f"{name}%"),
        as_dict=True
    )
    frappe.local.response['the items are']=item

