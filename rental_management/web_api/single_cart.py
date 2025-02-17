
import frappe
from frappe import _

@frappe.whitelist(allow_guest=True)
def single_cart(customer=None, rental_item_id=None, isSubitem=False, parentIndex=None):
    if not customer or not rental_item_id:
        frappe.throw(_("Missing required arguments"))

    try:
        frappe.logger().info(f"Received Customer: {customer}, Rental Item ID: {rental_item_id}, Is Subitem: {isSubitem}")

        rental_item_id = rental_item_id.split('[')[0]  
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
        rental_items = quotation_doc.get("custom_rental_items", [])
        items_to_remove = []
        removed_item_amount = 0  
        for item in rental_items:
            if item.rental_item_id == rental_item_id:
                items_to_remove.append(item.rental_item_id)
                removed_item_amount = item.price  
                break 

        if not items_to_remove:
            frappe.throw(f"Item '{rental_item_id}' not found in Quotation '{quotation_name}'")

        quotation_doc.custom_rental_items = [
            item for item in rental_items if item.rental_item_id not in items_to_remove
        ]
        for item in quotation_doc.items:
            if item.item_code == "Rental Services":
                item.amount -= removed_item_amount
                item.rate = item.amount  
                if item.amount <= 0:
                    quotation_doc.items.remove(item)
                break

        quotation_doc.grand_total = max(0, quotation_doc.grand_total - removed_item_amount)
        quotation_doc.total = max(0, quotation_doc.total - removed_item_amount)

        if not quotation_doc.get("custom_rental_items"):
            quotation_doc.docstatus = 1 

        if not quotation_doc.get("items"):
            quotation_doc.append("items", {
                "item_code": "Rental Services",
                "qty":1,
                "rate": 0,
                "amount": 0,
                "description": "Rental Services"
            })

        quotation_doc.save(ignore_permissions=True)
        frappe.db.commit()

        frappe.logger().info(f"Removed Item Amount: {removed_item_amount}")
        frappe.logger().info(f"Final Grand Total: {quotation_doc.grand_total}")

        return {
            "status": "success",
            "message": f"Item '{rental_item_id}' removed successfully from Quotation '{quotation_name}'.",
            "grand_total": float(quotation_doc.grand_total),
            "total": float(quotation_doc.total),
            "removed_item_amount": float(removed_item_amount),
        }

    except frappe.DoesNotExistError:
        frappe.throw("Quotation not found.")
    except Exception as e:
        frappe.throw(f"An error occurred: {str(e)}")


