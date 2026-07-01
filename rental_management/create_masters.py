import frappe

def create_masters():
    masters = ["Aadhar Card", "PAN Card", "Passport", "License", "Other"]
    for master in masters:
        if not frappe.db.exists("Security Document Type", {"document_name": master}):
            doc = frappe.new_doc("Security Document Type")
            doc.document_name = master
            doc.enabled = 1
            doc.insert(ignore_permissions=True)
    frappe.db.commit()
    print("Master records created successfully.")
