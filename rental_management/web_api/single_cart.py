


import frappe
from frappe import _

@frappe.whitelist(allow_guest=True)
def single_cart(customer=None, rental_item_id=None):
    if not customer or not rental_item_id:
        frappe.throw(_("Missing required arguments"))

    try:
        frappe.logger().info(f"Received Customer: {customer}, Rental Item ID: {rental_item_id}")

        rental_item_id = rental_item_id.split('[')[0]  # Ensure correct extraction

        # Fetch the latest draft quotation
        quotation = frappe.get_all(
            "Quotation",
            filters={"party_name": customer, "docstatus": 0},  # Only draft quotations
            fields=["name"],
            order_by="creation desc",
            limit_page_length=1
        )

        if not quotation:
            frappe.throw(f"No draft quotation found for customer '{customer}'.")

        quotation_name = quotation[0]["name"]
        quotation_doc = frappe.get_doc("Quotation", quotation_name)

        # Identify the item in custom_rental_items
        rental_items = quotation_doc.get("custom_rental_items", [])
        items_to_remove = []
        removed_item_amount = 0  # Store removed item amount

        for item in rental_items:
            if item.rental_item_id == rental_item_id:
                items_to_remove.append(item.rental_item_id)
                removed_item_amount = item.price  # Capture item price
                break  # Only remove one item

        if not items_to_remove:
            frappe.throw(f"Item '{rental_item_id}' not found in Quotation '{quotation_name}'")

        # Remove the selected item from custom_rental_items
        quotation_doc.custom_rental_items = [
            item for item in rental_items if item.rental_item_id not in items_to_remove
        ]

        

        # Remove the item from the "Items" child table
        quotation_doc.items = [
            item for item in quotation_doc.items if item.item_code not in items_to_remove
        ]

        # Update grand total and total
        # quotation_doc.grand_total -= removed_item_amount
        # quotation_doc.total -= removed_item_amount  

        # Update amount in the "Items" table after removal
        for item in quotation_doc.items:
            item.amount -= removed_item_amount  # Decrease amount field
            item.rate = item.amount  # Adjust rate if required

        # If no items remain, change Quotation status to "Open"
        if not quotation_doc.get("custom_rental_items"):
            quotation_doc.docstatus = 1  # Open status

        # Save changes and commit
        quotation_doc.save(ignore_permissions=True)
        frappe.db.commit()

        frappe.logger().info(f"Removed Item Amount: {removed_item_amount}")
        frappe.logger().info(f"Final Grand Total: {quotation_doc.grand_total}")

        # Collect updated item details to return
        updated_items = [
            {
                "item_code": item.item_code,
                "description": item.description,
                "quantity": item.qty,
                "rate": item.rate,
                "amount": item.amount
            }
            for item in quotation_doc.items
        ]

        return {
            "status": "success",
            "message": f"Item '{rental_item_id}' removed successfully from Quotation '{quotation_name}'.",
            "grand_total": float(quotation_doc.grand_total),
            "total": float(quotation_doc.total),  # Include updated total field
            "removed_item_amount": float(removed_item_amount),
            "updated_items": updated_items  # Return updated items
        }

    except frappe.DoesNotExistError:
        frappe.throw("Quotation not found.")
    except Exception as e:
        frappe.throw(f"An error occurred: {str(e)}")










