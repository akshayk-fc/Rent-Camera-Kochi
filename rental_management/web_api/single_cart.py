# import frappe
# @frappe.whitelist(allow_guest=True)
# def single_cart(quotation_name, rental_item_id):
#     try:
#         quotation = frappe.get_doc("Quotation", quotation_name)
#         if quotation.docstatus != 0:
#             frappe.throw("Cart clearing can only be done when the quotation is in draft status.")
#         for item in quotation.get("custom_rental_items", []):
#             if item.rental_item_id == rental_item_id:
#                 quotation.remove(item)
#         quotation.save(ignore_permissions=True)
#         frappe.db.commit()
#         return {
#             "status": "success",
#             "message": f"Item '{rental_item_id}' removed successfully from Quotation '{quotation_name}'."
#         }
#     except frappe.DoesNotExistError:
#         frappe.throw("Quotation not found.")
#     except Exception as e:
#         frappe.throw(f"An error occurred: {str(e)}")

# import frappe

# @frappe.whitelist(allow_guest=True)
# def single_cart(quotation_name, rental_item_id):
#     try:
#         # Debug: Log incoming parameters
#         frappe.logger().info(f"Received Quotation Name: {quotation_name}, Rental Item ID: {rental_item_id}")
        
#         quotation = frappe.get_doc("Quotation", quotation_name)

#         # Ensure doc is in draft
#         if quotation.docstatus != 0:
#             frappe.throw("Cart clearing can only be done when the quotation is in draft status.")
        
#         item_found = False

#         # Attempt to remove the item
#         for item in quotation.get("custom_rental_items", []):
#             if item.rental_item_id == rental_item_id:
#                 quotation.remove(item)
#                 item_found = True

#         if not item_found:
#             frappe.throw(f"Item '{rental_item_id}' not found in Quotation '{quotation_name}'")

#         quotation.save(ignore_permissions=True)
#         frappe.db.commit()

#         return {
#             "status": "success",
#             "message": f"Item '{rental_item_id}' removed successfully from Quotation '{quotation_name}'."
#         }

#     except frappe.DoesNotExistError:
#         frappe.throw("Quotation not found.")
#     except Exception as e:
#         frappe.throw(f"An error occurred: {str(e)}")



import frappe
from frappe import _


@frappe.whitelist(allow_guest=True)
def single_cart(quotation_name=None, rental_item_id=None):
    if not quotation_name or not rental_item_id:
        frappe.throw(_("Missing required arguments"))
    try:
        # Debug: Log incoming parameters
        frappe.logger().info(f"Received Quotation Name: {quotation_name}, Rental Item ID: {rental_item_id}")
        
        # Sanitize rental_item_id to remove any extra parts
        rental_item_id = rental_item_id.split('[')[0]
        
        quotation = frappe.get_doc("Quotation", quotation_name)

        # Ensure doc is in draft
        if quotation.docstatus != 0:
            frappe.throw("Cart clearing can only be done when the quotation is in draft status.")
        
        item_found = False

        # Attempt to remove the item
        for item in quotation.get("custom_rental_items", []):
            frappe.logger().info(f"Checking item: {item.rental_item_id}")
            if item.rental_item_id == rental_item_id:
                quotation.remove(item)
                item_found = True
                break

        if not item_found:
            frappe.throw(f"Item '{rental_item_id}' not found in Quotation '{quotation_name}'")

        quotation.save(ignore_permissions=True)
        frappe.db.commit()

        return {
            "status": "success",
            "message": f"Item '{rental_item_id}' removed successfully from Quotation '{quotation_name}'."
        }

    except frappe.DoesNotExistError:
        frappe.throw("Quotation not found.")
    except Exception as e:
        frappe.throw(f"An error occurred: {str(e)}")



    
        
        


    

