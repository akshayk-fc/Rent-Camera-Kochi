import frappe
import json
import random
from frappe.model.document import Document
from frappe import _
from frappe.utils import getdate, flt
from frappe.utils import now_datetime, get_datetime
from datetime import datetime

# def revert_stock(item_code, qty, stock_qty=1, warehouse="Stores - RAC"):
#     """
#     Revert stock based on stock_quantity multiplier
#     Only revert if Bin record exists (skip bundles)
#     """
#     actual_reversion = float(qty) * float(stock_qty)
    
#     # Check if item has stock tracking (Bin record exists)
#     bin_exists = frappe.db.exists("Bin", {
#         "item_code": item_code, 
#         "warehouse": warehouse
#     })
    
#     if not bin_exists:
#         # Item doesn't track stock (likely a bundle/service item)
#         frappe.logger().info(f"Skipping stock reversion for {item_code} - no Bin record")
#         return
    
#     current_stock = frappe.db.get_value(
#         "Bin",
#         {"item_code": item_code, "warehouse": warehouse},
#         "actual_qty"
#     ) or 0

#     new_qty = float(current_stock) + actual_reversion

#     frappe.db.set_value(
#         "Bin",
#         {"item_code": item_code, "warehouse": warehouse},
#         "actual_qty",
#         new_qty
#     )
    
#     frappe.logger().info(f"Reverted stock for {item_code}: {current_stock} + {actual_reversion} = {new_qty}")




@frappe.whitelist(allow_guest=True)
def create_quotation(
    customer=None,
    booking_details=None,
    quantity=0,
    custom_rental_from_date=None,
    custom_rental_to_date=None,
    custom_actual_to_date=None
):
    try:

        # ---------------------------------------------------
        # VALIDATE CUSTOMER
        # ---------------------------------------------------
        if not frappe.db.exists("Customer", customer):
            return {
                "error": f"Customer {customer} not found."
            }

        # ---------------------------------------------------
        # PARSE BOOKING DETAILS
        # ---------------------------------------------------
        if isinstance(booking_details, str):
            try:
                booking_details = json.loads(booking_details)
            except Exception:
                return {
                    "error": "Invalid booking_details format"
                }

        if not isinstance(booking_details, list):
            return {
                "error": "booking_details must be list"
            }

        # ---------------------------------------------------
        # CONVERT DATES
        # ---------------------------------------------------
        rental_from = get_datetime(custom_rental_from_date)
        rental_to = get_datetime(custom_rental_to_date)
        actual_to = get_datetime(custom_actual_to_date)

        # ---------------------------------------------------
        # FIND MATCHING QUOTATION
        #
        # CONDITIONS:
        # 1. Same customer
        # 2. Draft OR Submitted
        # 3. Rental dates overlap
        #
        # This handles extension cases
        # ---------------------------------------------------
        quotations = frappe.get_all(
            "Quotation",
            filters={
                "party_name": customer,
                "docstatus": ["in", [0, 1]]
            },
            fields=[
                "name",
                "docstatus",
                "custom_rental_from_date",
                "custom_rental_to_date",
                "custom_actual_to_date",
                "creation"
            ],
            order_by="creation desc"
        )

        matched_quotation = None

        for q in quotations:

            q_from = q.custom_rental_from_date
            q_to = q.custom_actual_to_date or q.custom_rental_to_date

            if not q_from or not q_to:
                continue

            q_from = get_datetime(q_from)
            q_to = get_datetime(q_to)

            overlap = (
                rental_from <= q_to
                and actual_to >= q_from
            )

            if overlap:
                matched_quotation = q
                break

        # ---------------------------------------------------
        # USE EXISTING OR CREATE NEW
        # ---------------------------------------------------
        if matched_quotation:

            quotation = frappe.get_doc(
                "Quotation",
                matched_quotation.name
            )

            # ---------------------------------------------------
            # IF SUBMITTED -> CREATE AMENDMENT COPY
            # ---------------------------------------------------
            if quotation.docstatus == 1:

                amended = frappe.copy_doc(quotation)

                amended.amended_from = quotation.name
                amended.docstatus = 0
                amended.name = None

                for row in amended.items:
                    row.name = None

                for row in amended.custom_rental_items:
                    row.name = None

                quotation = amended

        else:

            quotation = frappe.new_doc("Quotation")

        # ---------------------------------------------------
        # UPDATE HEADER
        # ---------------------------------------------------
        quotation.party_name = customer
        quotation.custom_rental_from_date = custom_rental_from_date
        quotation.custom_rental_to_date = custom_rental_to_date
        quotation.custom_actual_to_date = custom_actual_to_date

        # ---------------------------------------------------
        # PROCESS ITEMS
        # ---------------------------------------------------
        for item in booking_details:

            item_code = item.get("rental_item_id")
            item_name = item.get("item_name")

            qty = float(item.get("quantity", 0))
            price = float(item.get("price", 0))
            stock_quantity = float(
                item.get("stock_quantity", 1)
            )

            if qty <= 0:
                return {
                    "error": f"Invalid quantity for {item_code}"
                }

            # ---------------------------------------------------
            # FIND EXISTING MAIN ITEM
            # ---------------------------------------------------
            existing_row = next(
                (
                    d for d in quotation.custom_rental_items
                    if d.rental_item_id == item_code
                    and not d.get("parent_rental_item_id")
                ),
                None
            )

            # ---------------------------------------------------
            # MERGE EXISTING ITEM
            # ---------------------------------------------------
            if existing_row:

                existing_row.quantity = (
                    float(existing_row.quantity or 0)
                    + qty
                )

                existing_row.price = price
                existing_row.stock_quantity = stock_quantity

                existing_row.amount = (
                    existing_row.quantity * price
                )

            # ---------------------------------------------------
            # ADD NEW ITEM
            # ---------------------------------------------------
            else:

                quotation.append("custom_rental_items", {
                    "rental_item_id": item_code,
                    "item_name": item_name,
                    "pricelist_name": item.get(
                        "pricelist_name"
                    ),
                    "price": price,
                    "quantity": qty,
                    "stock_quantity": stock_quantity,
                    "amount": qty * price
                })

            # ---------------------------------------------------
            # HANDLE SUB ITEMS
            # ---------------------------------------------------
            for sub in item.get("selected_subitems", []):

                sub_code = sub.get("item_code")

                sub_qty = float(
                    sub.get("quantity", 0)
                )

                sub_existing = next(
                    (
                        d for d in quotation.custom_rental_items
                        if d.rental_item_id == sub_code
                        and d.get(
                            "parent_rental_item_id"
                        ) == item_code
                    ),
                    None
                )

                # ---------------------------------------------------
                # MERGE SUB ITEM
                # ---------------------------------------------------
                if sub_existing:

                    sub_existing.quantity = (
                        float(sub_existing.quantity or 0)
                        + sub_qty
                    )

                    sub_existing.amount = (
                        sub_existing.quantity
                        * float(sub_existing.price or 0)
                    )

                # ---------------------------------------------------
                # ADD SUB ITEM
                # ---------------------------------------------------
                else:

                    sub_row = {
                        "rental_item_id": sub_code,
                        "item_name": frappe.db.get_value(
                            "Item",
                            sub_code,
                            "item_name"
                        ),
                        "pricelist_name": item.get(
                            "pricelist_name"
                        ),
                        "price": 0,
                        "quantity": sub_qty,
                        "stock_quantity": sub.get(
                            "stock_quantity", 1
                        ),
                        "amount": 0
                    }

                    # add parent only if field exists
                    meta = frappe.get_meta(
                        quotation.meta.get_field(
                            "custom_rental_items"
                        ).options
                    )

                    if meta.has_field(
                        "parent_rental_item_id"
                    ):
                        sub_row[
                            "parent_rental_item_id"
                        ] = item_code

                    quotation.append(
                        "custom_rental_items",
                        sub_row
                    )

        # ---------------------------------------------------
        # TOTAL
        # ---------------------------------------------------
        total_amount = sum(
            float(d.amount or 0)
            for d in quotation.custom_rental_items
        )

        # ---------------------------------------------------
        # UPDATE RENTAL SERVICE ITEM
        # ---------------------------------------------------
        rental_service_item = next(
            (
                i for i in quotation.items
                if i.item_code == "Rental Services"
            ),
            None
        )

        if rental_service_item:

            rental_service_item.qty = 1
            rental_service_item.rate = total_amount
            rental_service_item.amount = total_amount

        else:

            quotation.append("items", {
                "item_code": "Rental Services",
                "item_name": "Rental Services",
                "qty": 1,
                "rate": total_amount,
                "amount": total_amount
            })

        # ---------------------------------------------------
        # TAX TOTAL
        # ---------------------------------------------------
        total_tax_amount = sum(
            float(t.tax_amount or 0)
            for t in quotation.taxes
        )

        # ---------------------------------------------------
        # SAVE
        # ---------------------------------------------------
        quotation.flags.ignore_permissions = True
        quotation.save()

        frappe.db.commit()

        # ---------------------------------------------------
        # RESPONSE
        # ---------------------------------------------------
        return {
            "quotation_name": quotation.name,
            "docstatus": quotation.docstatus,
            "total": total_amount,
            "tax": total_tax_amount,
            "custom_rental_items": [
                {
                    "rental_item_id": d.rental_item_id,
                    "item_name": d.item_name,
                    "quantity": d.quantity,
                    "price": d.price,
                    "amount": d.amount
                }
                for d in quotation.custom_rental_items
            ]
        }

    except Exception as e:

        frappe.log_error(
            frappe.get_traceback(),
            "Create Quotation Error"
        )

        return {
            "error": str(e)
        }
# @frappe.whitelist(allow_guest=True)
# def create_quotation(customer=None, booking_details=None, quantity=0,
#                      custom_rental_from_date=None, custom_rental_to_date=None, custom_actual_to_date=None):
#     try:
#         if not frappe.db.exists("Customer", customer):
#             return {"error": f"Customer {customer} not found."}

#         if isinstance(booking_details, str):
#             try:
#                 booking_details = json.loads(booking_details)
#             except json.JSONDecodeError:
#                 frappe.log_error(frappe.get_traceback(), "Invalid booking_details format")
#                 return {"error": "Invalid booking_details format."}

#         if not isinstance(booking_details, list) or not all(isinstance(item, dict) for item in booking_details):
#             return {"error": "Invalid booking_details format. Expected a list of dictionaries."}

#         for item in booking_details:
#             if item.get('quantity', 0) <= 0:
#                 return {"error": f"Item {item.get('item_name', 'unknown')} must have a quantity greater than zero."}

#         existing_quotation = frappe.get_all(
#             "Quotation",
#             filters={"party_name": customer, "status": "Draft"},
#             fields=["name"]
#         )

#         quotation = (
#             frappe.get_doc("Quotation", existing_quotation[0]["name"])
#             if existing_quotation else frappe.new_doc("Quotation")
#         )
#         quotation.update({
#             "party_name": customer,
#             "status": "Draft",
#             "custom_rental_from_date": custom_rental_from_date,
#             "custom_rental_to_date": custom_rental_to_date,
#             "custom_actual_to_date": custom_actual_to_date
#         })

#         all_items = []

#         for item in booking_details:
#             item_found = False
#             stock_quantity = item.get('stock_quantity', 1)
#             for q_item in quotation.custom_rental_items:
#                 if q_item.rental_item_id == item.get('rental_item_id'):
#                     new_quantity = q_item.quantity + item.get('quantity')
#                     if new_quantity < 0:
#                         return {"error": f"Quantity for item {item.get('item_name')} cannot be negative."}
#                     elif new_quantity == 0:
#                         quotation.remove(q_item)
#                     else:
#                         q_item.quantity = new_quantity
#                         q_item.amount = q_item.quantity * q_item.price
#                         for sub_item in quotation.custom_rental_items:
#                             if sub_item.get('parent_rental_item_id') == q_item.rental_item_id:
#                                 sub_item.quantity = sub_item.get('base_quantity', 1) * new_quantity
#                                 sub_item.amount = sub_item.quantity * sub_item.price
#                     item_found = True
#                     break

#             if not item_found:
#                 sub_items = item.get("selected_subitems", [])
#                 main_item_entry = {
#                     "rental_item_id": item.get('rental_item_id'),
#                     "item_name": item.get('item_name'),
#                     "pricelist_name": item.get('pricelist_name'),
#                     "price": item.get('price'),
#                     "quantity": item.get('quantity'),
#                     "stock_quantity" : stock_quantity,
#                     "amount": item.get('quantity') * item.get('price'),
#                     "subitems": []
#                 }
#                 quotation.append("custom_rental_items", main_item_entry)

#                 for sub_item in sub_items:
#                     sub_item_entry = next(
#                         (sub for sub in quotation.custom_rental_items
#                         if sub.get('rental_item_id') == sub_item["item_code"] 
#                         and sub.get('parent_rental_item_id') == item.get('rental_item_id')),
#                         None
#                     )

#                     if sub_item_entry:
#                         sub_item_entry.quantity += sub_item["quantity"]
#                         sub_item_entry.amount = sub_item_entry.quantity * sub_item_entry.price
#                     else:
#                         sub_item_entry = {
#                             "rental_item_id": sub_item["item_code"],
#                             "item_name": frappe.get_value("Item", sub_item["item_code"], "item_name"),
#                             "pricelist_name": item.get('pricelist_name'),
#                             "price": 0,
#                             "quantity": sub_item["quantity"],
#                             "stock_quantity" : sub_item.get('stock_quantity') if sub_item.get('stock_quantity') else 1,
#                             "amount": 0,
#                             "parent_rental_item_id": item.get('rental_item_id')
#                         }
#                         main_item_entry["subitems"].append(sub_item_entry)
#                         quotation.append("custom_rental_items", sub_item_entry)

#                 all_items.append(main_item_entry)

#         total_amount = sum(item.get('amount', 0) for item in quotation.custom_rental_items)

#         rental_service_item = next((i for i in quotation.items if i.item_code == "Rental Services"), None)
#         if rental_service_item:
#             rental_service_item.rate = total_amount
#         else:
#             quotation.append("items", {
#                 "item_code": "Rental Services",
#                 "item_name": "Rental Services",
#                 "qty": 1,
#                 "rate": total_amount
#             })
        
#         total_tax_amount = sum(tax.get('tax_amount', 0) for tax in quotation.taxes)
#         # -----------------------
#         # STOCK DEDUCTION LOGIC
#         # -----------------------
#         # def deduct_stock(item_code, qty, stock_qty=1):
#         #     """
#         #     Deduct stock based on stock_quantity multiplier
#         #     """
#         #     actual_deduction = float(qty) * float(stock_qty)
            
#         #     # Check if item has stock tracking (Bin record exists)
#         #     bin_exists = frappe.db.exists("Bin", {
#         #         "item_code": item_code, 
#         #         "warehouse": "Stores - RAC"
#         #     })
            
#         #     if not bin_exists:
#         #         # Item doesn't track stock (likely a bundle/service item)
#         #         return
            
#         #     current_stock = frappe.db.get_value(
#         #         "Bin",
#         #         {"item_code": item_code, "warehouse": "Stores - RAC"},
#         #         "actual_qty"
#         #     ) or 0

#         #     if float(current_stock) < actual_deduction:
#         #         frappe.throw(f"Insufficient stock for Item {item_code}. Available: {current_stock}, Required: {actual_deduction}")

#         #     new_qty = float(current_stock) - actual_deduction

#         #     frappe.db.set_value(
#         #         "Bin",
#         #         {"item_code": item_code, "warehouse": "Stores - RAC"},
#         #         "actual_qty",
#         #         new_qty
#         #     )

#         # # Deduct stock for ALL items (both main and sub-items)
#         # # Stock will only be deducted for items that have Bin records
#         # for it in quotation.custom_rental_items:
#         #     stock_qty = it.get('stock_quantity', 1)
#         #     deduct_stock(it.rental_item_id, it.quantity, stock_qty)

#         try:
#             quotation.save(ignore_permissions=True)
#             frappe.db.commit()
#             # return {
#             #     "quotation_name": quotation.name,
#             #     "custom_rental_items": all_items,
#             #     "total": total_amount,
#             #     "tax": total_tax_amount
#             # }
#             return {
#                 "quotation_name": quotation.name,
#                 "custom_rental_items": [
#                     {
#                         "rental_item_id": i.rental_item_id,
#                         "item_name": i.item_name,
#                         "pricelist_name": i.pricelist_name,
#                         "price": i.price,
#                         "quantity": i.quantity,
#                         "stock_quantity": i.stock_quantity,
#                         "amount": i.amount,
#                         "rental_item_id": i.rental_item_id
#                     }
#                     for i in quotation.custom_rental_items
#                 ],
#                 "total": total_amount,
#                 "tax": total_tax_amount
#             }
#         except Exception as e:
#             frappe.log_error(frappe.get_traceback(), "Save Quotation Error")
#             return {"error": f"Failed to save Quotation: {str(e)}"}
#     except Exception as e:
#         frappe.log_error(frappe.get_traceback(), "Create Quotation Error")
#         return {"error": f"An error occurred: {str(e)}"}


@frappe.whitelist(allow_guest=True)
def get_customer_draft_quotations(customer_name):
    if not customer_name:
        return {"error": "Customer name is required."}
    if not frappe.db.exists("Customer", customer_name):
        return {"error": f"Customer '{customer_name}' does not exist."}

    quotations = frappe.get_all(
        "Quotation",
        filters={"party_name": customer_name, "status": "Draft"},
        fields=["name", "transaction_date", "total", "status", "custom_rental_from_date", "custom_rental_to_date", "custom_actual_to_date"],
        order_by="transaction_date desc"
    )

    for quotation in quotations:
        # Fetch all rental items linked to this quotation
        custom_rental_items = frappe.get_all(
            "Booking Details",
            filters={"parent": quotation["name"]},
            fields=["rental_item_id", "item_name", "pricelist_name", "price", "quantity","stock_quantity", "amount"]
        )

        main_items = []
        processed_items = set()

        for item in custom_rental_items:
            # Check if the item is a subitem of a bundle
            subitem_of_bundle = frappe.get_all(
                "Product Bundle Item",
                filters={"item_code": item["rental_item_id"]},
                fields=["parent"]
            )

            if subitem_of_bundle:
                parent_bundle = subitem_of_bundle[0]["parent"]

                # If the parent bundle is not yet processed, add it
                if parent_bundle not in processed_items:
                    bundle_details = frappe.get_value(
                        "Item",
                        {"name": parent_bundle},
                        ["brand", "image"],
                        as_dict=True
                    )
                    
                    bundle_price = frappe.get_value(
                        "Item Price",
                        {"item_code": parent_bundle, "price_list": item["pricelist_name"]},  # Change 'pricelist' to 'price_list'
                        "price_list_rate"
                    )

                    main_items.append({
                        "rental_item_id": parent_bundle,
                        "item_name": parent_bundle,
                        "pricelist_name": item["pricelist_name"],
                        "price": bundle_price if bundle_price else 0,
                        "quantity": item["quantity"],
                        "stock_quantity": item["stock_quantity"],
                        "amount": (bundle_price if bundle_price else 0) * item["quantity"],
                        "brand": bundle_details.get("brand") if bundle_details else None,
                        "image": bundle_details.get("image") if bundle_details else None,
                        "subitems": []  # Initialize subitems here
                    })
                    processed_items.add(parent_bundle)

                # Add the sub-item to the parent bundle's subitems and update totals
                for main_item in main_items:
                    if main_item["rental_item_id"] == parent_bundle:
                        # Ensure the "subitems" key exists
                        if "subitems" not in main_item:
                            main_item["subitems"] = []

                        main_item["subitems"].append({
                            "rental_item_id": item["rental_item_id"],
                            "item_name": item["item_name"],
                            "pricelist_name": item["pricelist_name"],
                            "price": item["price"],
                            "amount": item["amount"],
                            "parent_rental_item_id": parent_bundle,
                            "parent_item_name": main_item["item_name"],
                            "doctype": "Booking Details"
                        })

                        # Update parent bundle's total price and amount
                        main_item["price"] += item["price"]
                        main_item["amount"] += item["amount"]
            else:
                # Handle individual items not part of a bundle
                if item["rental_item_id"] not in processed_items:
                    item_details = frappe.get_value(
                        "Item",
                        {"name": item["rental_item_id"]},
                        ["brand", "image"],
                        as_dict=True
                    )
                    item["brand"] = item_details.get("brand") if item_details else None
                    item["image"] = item_details.get("image") if item_details else None
                    main_items.append(item)
                    processed_items.add(item["rental_item_id"])

        # Add processed rental items to the quotation
        quotation["custom_rental_items"] = main_items

    # Return the processed quotations
    return {"quotations": quotations}



@frappe.whitelist(allow_guest=True)
def submit_quotation_without_booking(quotation_name):
    try:
        if not frappe.db.exists("Quotation", quotation_name):
            return {"error": f"Quotation '{quotation_name}' does not exist."}
        quotation = frappe.get_doc("Quotation", quotation_name)
        if quotation.docstatus != 0:
            return {"error": f"Quotation '{quotation_name}' is already submitted or in an invalid state."}
        quotation.submit()
        return {"message": f"Quotation '{quotation_name}' has been successfully submitted."}
    except Exception as e:
        frappe.log_error(frappe.get_traceback(), "Submit Quotation Error")
        return {"error": f"An error occurred: {str(e)}"}
        

def get_tax_template(customer, company, is_inclusive_tax):
    """
    Helper function to determine the Sales Taxes and Charges Template.
    """
    # Fetch company abbreviation for standard ERPNext template naming
    try:
        abbr = frappe.db.get_value("Company", company, "abbr") or "RAC"
    except Exception:
        abbr = "RAC"

    if not is_inclusive_tax:
        return f"Exempted - {abbr}"

    try:
        # Get Customer State
        customer_address_name = frappe.db.get_value(
            "Dynamic Link", 
            {"link_doctype": "Customer", "link_name": customer, "parenttype": "Address"}, 
            "parent"
        )
        customer_state = frappe.db.get_value("Address", customer_address_name, "state") if customer_address_name else None
        
        # Get Company State
        company_address_name = frappe.db.get_value(
            "Dynamic Link", 
            {"link_doctype": "Company", "link_name": company, "parenttype": "Address"}, 
            "parent"
        )
        company_state = frappe.db.get_value("Address", company_address_name, "state") if company_address_name else None
        
        if not customer_state or not company_state:
            # Default to In-state if unknown, since India Compliance treats unknown POS as intra-state
            return f"Output GST In-state - {abbr}"
            
        if customer_state.strip().lower() == company_state.strip().lower():
            return f"Output GST In-state - {abbr}"
        else:
            return f"Output GST Out-state - {abbr}"
    except Exception as e:
        frappe.log_error(frappe.get_traceback(), "Error in get_tax_template")
        return f"Output GST In-state - {abbr}"

@frappe.whitelist(allow_guest=True)
def create_sales_order_and_booking_entry(quotation_name, sales_person=None, is_inclusive_tax=True):
    try:
        if not frappe.db.exists("Quotation", quotation_name):
            return {"error": f"Quotation '{quotation_name}' does not exist."}
        
        # Fetch the Quotation
        quotation = frappe.get_doc("Quotation", quotation_name)
        
        if quotation.docstatus != 1:
            return {"error": f"Quotation '{quotation_name}' is not in a submitted state. Please submit the Quotation first."}
        
        # Fetch the Customer
        customer = frappe.db.get_value(
            "Customer",
            {"customer_name": quotation.party_name},
            ["mobile_no"],
            as_dict=True
        )
        if not customer:
            return {"error": f"No Customer found with the name '{quotation.party_name}'."}
        
        custom_mobile_number = customer.get("mobile_no") if customer else None
        
        # Create Booking Entry
        booking_entry = frappe.new_doc("Booking Entry")
        booking_entry.customer = quotation.party_name
        booking_entry.custom_mobile_number = custom_mobile_number  # Set mobile number
        #booking_entry.pickup_from_date = quotation.custom_rental_from_date  # Set pickup_from_date
        booking_entry.rental_from_date = quotation.custom_rental_from_date
        booking_entry.rental_to_date = quotation.custom_rental_to_date
        booking_entry.actual_to_date = quotation.custom_actual_to_date
        booking_entry.status = "Reserved"
        booking_entry.quotation = quotation_name
        
        # Add rental items to Booking Entry
        for item in quotation.custom_rental_items:
            booking_entry.append("rental_items", {
                "rental_item_id": item.rental_item_id,
                "item_name": item.item_name,
                "pricelist_name": item.pricelist_name,
                "price": item.price,
                "quantity": item.quantity,
                "stock_quantity": item.stock_quantity,
                "amount": item.amount
            })
        
        booking_entry.insert(ignore_permissions=True)
        booking_entry.submit()
        
        # Create Sales Order
        sales_order = frappe.new_doc("Sales Order")
        sales_order.customer = quotation.party_name
        sales_order.delivery_date = quotation.custom_rental_to_date or frappe.utils.nowdate()
        sales_order.custom_rental_from_date = quotation.custom_rental_from_date
        sales_order.custom_rental_to_date_ = quotation.custom_rental_to_date
        sales_order.custom_actual_to_date_ = quotation.custom_actual_to_date
        sales_order.custom_booking_entry = booking_entry.name  # Set custom_booking_entry field
        tax_template = get_tax_template(sales_order.customer, sales_order.company, is_inclusive_tax)

        if tax_template:
            sales_order.taxes_and_charges = tax_template
            sales_order.run_method("set_missing_values")
            sales_order.run_method("calculate_taxes_and_totals")
        else:
            frappe.throw("GST Template not found.")
        
        # Add items to Sales Order
        for item in quotation.custom_rental_items:
            sales_order.append("custom_rental_items", {
                "rental_item_id": item.rental_item_id,
                "item_name": item.item_name,
                "quantity": item.quantity,
                "stock_quantity": item.stock_quantity,
                "pricelist_name": item.pricelist_name,
                "price": item.price,
                "amount": item.amount
            })
        for item in quotation.items:
            sales_order.append("items", {
                "item_code": item.item_code,
                "qty": item.qty,
                "rate": item.rate,
                "amount": item.amount,
                "delivery_date": quotation.custom_rental_to_date
            })
        
        # Add sales person to the Sales Team child table
        if sales_person:
            sales_order.append("sales_team", {
                "sales_person": sales_person,
                "allocated_percentage": 100  # Optional: Adjust percentage as required
            })
        
        sales_order.insert(ignore_permissions=True)
        sales_order.submit()
        
        return {
            "message": f"Sales Order '{sales_order.name}' and Booking Entry '{booking_entry.name}' created successfully for Quotation '{quotation_name}'.",
            "sales_order_name": sales_order.name,
            "booking_entry_name": booking_entry.name
        }
    except Exception as e:
        frappe.log_error(frappe.get_traceback(), "Create Sales Order and Booking Entry Error")
        return {"error": f"An error occurred: {str(e)}"}



@frappe.whitelist(allow_guest=True)
def delete_quotation(customer):
    if not customer:
        return {"error": "Customer is required to clear the cart and delete the quotation."}

    try:
        if not frappe.db.exists("Customer", customer):
            return {"error": f"Customer '{customer}' does not exist."}

        quotations = frappe.get_all(
            "Quotation",
            filters={"party_name": customer, "status": "Draft"},
            fields=["name"],
            order_by="creation desc"
        )

        if not quotations:
            return {"message": f"No draft quotations found for Customer '{customer}'."}

        for q in quotations:
            quotation = frappe.get_doc("Quotation", q["name"])

            # safety check – only re-add stock for draft docs
            # if quotation.docstatus == 0:
            #     for it in quotation.custom_rental_items:
            #         # add stock back
            #         revert_stock(it.rental_item_id, it.quantity)

            frappe.delete_doc("Quotation", quotation.name, ignore_permissions=True)

        frappe.db.commit()
        return {"success": f"All draft quotations for Customer '{customer}' have been deleted successfully."}

    except Exception as e:
        frappe.log_error(frappe.get_traceback(), "Clear Cart and Delete Quotation Error")
        return {"error": f"An error occurred: {str(e)}"}


@frappe.whitelist(allow_guest=True)
def submit_and_create_sales_order_booking(quotation_name, sales_person=None, is_inclusive_tax=True, payment_entry_name=None,  delivery_charges=None):
    try:
        if not frappe.db.exists("Quotation", quotation_name):
            return {"error": f"Quotation '{quotation_name}' does not exist."}
        quotation = frappe.get_doc("Quotation", quotation_name)
        if not quotation.custom_rental_items:
            return {"error": "Cannot checkout: this quotation has no items in the cart."}

        # If the quotation is not submitted yet, submit it.
        if quotation.docstatus == 0:
            quotation.submit()
        
        # Proceed with creating the sales order and booking entry
        sales_order = frappe.new_doc("Sales Order")
        sales_order.customer = quotation.party_name
        sales_order.delivery_date = quotation.custom_rental_to_date or frappe.utils.nowdate()
        sales_order.custom_pickup_from_date = quotation.custom_rental_from_date
        sales_order.custom_rental_from_date = quotation.custom_rental_from_date
        sales_order.custom_rental_to_date = quotation.custom_rental_to_date
        sales_order.custom_actual_to_date = quotation.custom_actual_to_date
        #sales_order.taxes_and_charges = "Output GST In-state"
        tax_template = get_tax_template(sales_order.customer, sales_order.company, is_inclusive_tax)

        if tax_template:
            sales_order.taxes_and_charges = tax_template
            sales_order.run_method("set_missing_values")
            sales_order.run_method("calculate_taxes_and_totals")
        else:
            frappe.throw("GST Template not found.")
        
        if is_inclusive_tax:
            if sales_order.taxes:
                for tax in sales_order.taxes:
                    tax.included_in_print_rate = 0
        else:
            if sales_order.taxes:
                for tax in sales_order.taxes:
                    tax.included_in_print_rate = 1

        delivery_charges = flt(delivery_charges)
        #frappe.throw(f"Delivery Charges: {delivery_charges}")
        if delivery_charges:
            company_abbr = frappe.db.get_value("Company", sales_order.company, "abbr")
            shipping_account = frappe.db.get_value("Account", f"shipping charges - {company_abbr}", "name")
            if not shipping_account:
                frappe.throw(f"Shipping Charge account not found for company {sales_order.company}.")
            sales_order.append("taxes", {
                "charge_type": "Actual",
                "account_head": shipping_account,
                "description": "Delivery Charges",
                "tax_amount": delivery_charges
            })


        # Add items from Quotation to Sales Order
        for item in quotation.custom_rental_items:
            sales_order.append("custom_rental_items", {
                "rental_item_id": item.rental_item_id,
                "item_name": item.item_name,
                "quantity": item.quantity,
                "stock_quantity": item.stock_quantity,
                "pricelist_name": item.pricelist_name,
                "price": item.price,
                "amount": item.amount
            })

        for item in quotation.items:
            sales_order.append("items", {
                "item_code": item.item_code,
                "qty": item.qty,
                "rate": item.rate,
                "amount": item.amount,
                "delivery_date": quotation.custom_rental_to_date
            })

        # Add sales_person and total_allocated_percentage to sales_team child table
        if sales_person:
            sales_order.append("sales_team", {
                "sales_person": sales_person,
                "allocated_percentage": 100  # Set to 100 directly
            })

        sales_order.insert(ignore_permissions=True)
        
        # Create Booking Entry
        booking_entry = frappe.new_doc("Booking Entry")
        booking_entry.customer = quotation.party_name
        booking_entry.pickup_from_date = quotation.custom_rental_from_date # Set pickup_from_date
        booking_entry.rental_from_date = quotation.custom_rental_from_date
        booking_entry.rental_to_date = quotation.custom_rental_to_date
        booking_entry.actual_to_date = quotation.custom_actual_to_date
        booking_entry.status = "Reserved"
        booking_entry.quotation = quotation_name
        booking_entry.sales_order = sales_order.name
        booking_entry.custom_is_gst = 1 if tax_template else 0  # Set GST flag based on tax template existence

        # Add items to Booking Entry
        for item in quotation.custom_rental_items:
            booking_entry.append("rental_items", {
                "rental_item_id": item.rental_item_id,
                "item_name": item.item_name,
                "pricelist_name": item.pricelist_name,
                "price": item.price,
                "quantity": item.quantity,
                "stock_quantity": item.stock_quantity,
                "amount": item.amount
            })

        booking_entry.insert(ignore_permissions=True)

        sales_order.custom_booking_entry = booking_entry.name
        sales_order.submit()

        if payment_entry_name:
            pe_unallocated = frappe.db.get_value("Payment Entry", payment_entry_name, "unallocated_amount")
            if pe_unallocated:
                payment_entry = frappe.get_doc("Payment Entry", payment_entry_name)
                payment_entry.append("references", {
                    "reference_doctype": "Sales Order",
                    "reference_name": sales_order.name,
                    "allocated_amount": pe_unallocated
                })
                payment_entry.save(ignore_permissions=True)
                payment_entry.submit()

        booking_entry.submit()

        return {
            "message": f"Quotation '{quotation_name}' submitted, and Sales Order '{sales_order.name}' & Booking Entry '{booking_entry.name}' created successfully.",
            "quotation_name": quotation.name,
            "sales_order_name": sales_order.name,
            "booking_entry_name": booking_entry.name
        }

    except Exception as e:
        frappe.log_error(frappe.get_traceback(), "Submit and Create Sales Order and Booking Error")
        return {"error": f"An error occurred: {str(e)}"}


@frappe.whitelist(allow_guest=True)
def get_sales_persons():
    try:
        sales_persons = frappe.get_all("Sales Person", fields=["sales_person_name"])
        return {"sales_persons": sales_persons}
    except Exception as e:
        frappe.log_error(frappe.get_traceback(), _("Error while fetching Sales Persons"))
        return {"error": str(e)}

def send_sms(mobile_no, message):
    print(f"Sending SMS to {mobile_no}: {message}")


@frappe.whitelist(allow_guest=True)
def generate_otp(customer):
    import random  # Ensure this is imported

    # Fetch Customer Document
    customer_doc = frappe.get_doc("Customer", customer)
    if not customer_doc.mobile_no:
        frappe.throw("Customer does not have a registered mobile number.")
    
    # Fetch Total Amount from the Latest Quotation (considering both Draft and Submitted)
    quotation = frappe.db.sql(
        """
        SELECT base_total 
        FROM `tabQuotation`
        WHERE party_name = %s
        ORDER BY creation DESC
        LIMIT 1
        """,
        customer,
        as_dict=True
    )
    
    if not quotation:
        frappe.throw(f"No Quotation found for customer: {customer}")
    
    latest_total = quotation[0].base_total

    # Generate 4-digit OTP
    otp = random.randint(1000, 9999)
    
    # Create OTP Verification Document
    otp_doc = frappe.new_doc("OTP Verification")
    otp_doc.custom_customer_name = customer_doc.name  # Set custom customer name
    otp_doc.phone = customer_doc.mobile_no  # Populate mandatory phone field
    otp_doc.otp = otp
    otp_doc.time = now_datetime()
    otp_doc.custom_total_amount = latest_total  # Add total amount to custom_total_amount field

    if not customer_doc.get("custom_skip_notifications"):
        otp_doc.custom_sms_type = "Order Confirmation"  # Set the custom_sms_type to "Order Confirmation"

    otp_doc.insert(ignore_permissions=True)
    
    # Log and Send OTP
    frappe.logger().info(f"Generated OTP: {otp} for customer {customer_doc.name}")
    if not customer_doc.get("custom_skip_notifications"):
        send_sms(customer_doc.mobile_no, f"Your OTP is {otp}. Quotation Amount: {latest_total}")
    
    # Return Response
    return {
        "message": "OTP sent successfully."
    }



def time_diff_in_seconds(start_time, end_time):
    """Calculate the difference in seconds between two datetime objects."""
    if not start_time or not end_time:
        return 0
    time_difference = end_time - start_time
    return time_difference.total_seconds()


@frappe.whitelist()
def validate_otp(customer, entered_otp):
    # Fetch the customer document
    customer_doc = frappe.get_doc("Customer", customer)
    if not customer_doc.mobile_no:
        frappe.throw("Customer does not have a registered mobile number.")

    # Fetch the latest OTP Verification document for this customer
    otp_verification = frappe.get_all(
        "OTP Verification",
        filters={"phone": customer_doc.mobile_no},
        fields=["otp", "time"],
        order_by="time desc",
        limit=1,
    )

    if not otp_verification:
        frappe.throw("No OTP found for this customer.")

    # Validate the entered OTP
    stored_otp = otp_verification[0].get("otp")
    if str(entered_otp) != str(stored_otp):
        frappe.throw("Invalid OTP. Please try again.")
    
    otp_time_str = otp_verification[0].get("time")
    otp_time = get_datetime(otp_time_str)  

    if (now_datetime() - otp_time).total_seconds() > 300:  
        frappe.throw("OTP has expired. Please generate a new one.")

    # Return success message
    return "OTP validation successful!"


@frappe.whitelist()
def update_booking_entry_from_quotation(booking_entry_id, quotation_id):
    # Fetch the Booking Entry document
    booking_entry = frappe.get_doc("Booking Entry", booking_entry_id)

    # Fetch the Booking details child table from the Quotation
    quotation_details = frappe.get_all(
        "Booking Details",  # Quotation child table
        filters={'parent': quotation_id},
        fields=['rental_item_id', 'quantity', 'price', 'amount','stock_quantity']
    )

    # Iterate over the Booking Entry's child table
    for booking_detail in booking_entry.rental_items:  # Booking Entry child table
        # Match the rental_item_id with Quotation child table
        matching_items = [
            q for q in quotation_details if q["rental_item_id"] == booking_detail.rental_item_id
        ]
        for item in matching_items:
            # Update the fields in the database directly
            frappe.db.set_value(
                "Booking details Table",  # Child table's name
                booking_detail.name,  # Unique identifier for the row
                "quantity",
                booking_detail.quantity + item["quantity"]
            )
            frappe.db.set_value(
                "Booking details Table",
                booking_detail.name,
                "price",
                booking_detail.price + item["price"]
            )
            frappe.db.set_value(
                "Booking details Table",
                booking_detail.name,
                "amount",
                booking_detail.amount + item["amount"]
            )

    # Optionally update the parent document's modified timestamp
    # frappe.db.set_value(
    #     "Booking Entry",
    #     booking_entry_id,
    #     "modified",
    #     frappe.utils.now()
    # )

    # Commit the changes
    frappe.db.commit()

    frappe.msgprint(f"Booking Entry {booking_entry_id} updated successfully with values from Quotation {quotation_id}.")

from frappe.utils import flt

@frappe.whitelist(allow_guest=True)
def create_advance_payment(customer, amount, mode_of_payment, reference_no=None, remarks=None):
    try:
        # Create unallocated advance payment
        payment_entry = frappe.new_doc("Payment Entry")
        payment_entry.payment_type = "Receive"
        payment_entry.party_type = "Customer"
        payment_entry.party = customer
        payment_entry.paid_amount = flt(amount)
        payment_entry.received_amount = flt(amount)
        payment_entry.mode_of_payment = mode_of_payment
        if reference_no:
            payment_entry.reference_no = reference_no
        payment_entry.reference_date = frappe.utils.nowdate()
        payment_entry.remarks = remarks or f"Advance Payment for {customer}"
        
        # Determine company and defaults
        company = frappe.defaults.get_user_default("company") or frappe.get_all("Company")[0].name
        payment_entry.company = company
        
        # Set accounts based on mode of payment
        mop = frappe.get_doc("Mode of Payment", mode_of_payment)
        paid_to = None
        for account in mop.accounts:
            if account.company == company:
                paid_to = account.default_account
                break
        
        if not paid_to:
            frappe.throw(f"Default Account not found for Mode of Payment: {mode_of_payment} and Company: {company}")
            
        payment_entry.paid_to = paid_to
        
        payment_entry.flags.ignore_permissions = True
        payment_entry.flags.ignore_mandatory = True
        payment_entry.insert()
        
        return {
            "status": "success",
            "payment_entry": payment_entry.name,
            "paid_amount": payment_entry.paid_amount
        }
    except Exception as e:
        frappe.log_error(frappe.get_traceback(), "Advance Payment Creation Error")
        return {"error": str(e)}

