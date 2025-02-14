


import frappe
from frappe import _

@frappe.whitelist(allow_guest=True)
def single_cart(customer=None, rental_item_id=None):
    if not customer or not rental_item_id:
        frappe.throw(_("Missing required arguments"))

    try:
        frappe.logger().info(f"Received Customer: {customer}, Rental Item ID: {rental_item_id}")

        rental_item_id = rental_item_id.split('[')[0]

        # Fetch the latest draft quotation
        quotation = frappe.get_all(
            "Quotation",
            filters={"party_name": customer, "docstatus": 0},
            fields=["name"],
            order_by="creation desc",
            limit_page_length=1
        )

        if not quotation:
            frappe.throw(f"No draft quotation found for customer '{customer}'.")

        quotation_name = quotation[0]["name"]
        
        quotation_doc = frappe.get_doc("Quotation", quotation_name)

        

        

        # Find the main item
        items_to_remove = []
        main_item_index = None

        rental_items = quotation_doc.get("custom_rental_items", [])

        for i, item in enumerate(rental_items):
            if item.rental_item_id == rental_item_id:
                main_item_index = i
                items_to_remove.append(item.rental_item_id)
                break

        if main_item_index is not None:
            # Remove bundled items (price = 0) following the main item
            for j in range(main_item_index + 1, len(rental_items)):
                if rental_items[j].price == 0:
                    items_to_remove.append(rental_items[j].rental_item_id)
                else:
                    break  # Stop when another main item is found (price > 0)

        if not items_to_remove:
            frappe.throw(f"Item '{rental_item_id}' not found in Quotation '{quotation_name}'")

        # Remove all related items
        quotation_doc.custom_rental_items = [
            item for item in rental_items if item.rental_item_id not in items_to_remove
        ]

        # If no items left, mark the quotation as Open
        if not quotation_doc.get("custom_rental_items"):
            quotation_doc.docstatus = 1  # Open status

        quotation_doc.save(ignore_permissions=True)
        frappe.db.commit()

        quotation_total = frappe.db.get_value("Quotation", quotation_name, "grand_total")

        return {
            "status": "success",
            "message": f"Item '{rental_item_id}' and related bundle items removed successfully from Quotation '{quotation_name}'.",
            "grand_total": float(quotation_total)

        }

    except frappe.DoesNotExistError:
        frappe.throw("Quotation not found.")
    except Exception as e:
        frappe.throw(f"An error occurred: {str(e)}")



