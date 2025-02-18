import frappe
from frappe import _
from frappe.utils import nowdate
from frappe.model.mapper import get_mapped_doc

# function to create sales invoice only if additional charges applied
@frappe.whitelist(allow_guest=True)
def rental_return_booking(booking_entry_id, additional_charges=None, item_warehouses=None, black_list=None, yellow_list=None, remarks=None, item_remarks=None):
    try:
        if not frappe.db.exists("Booking Entry", booking_entry_id):
            return {"error": f"Booking Entry '{booking_entry_id}' does not exist."}
                                            
        booking_entry = frappe.get_doc("Booking Entry", booking_entry_id)
        if not booking_entry.sales_order:
            return {"error": f"No linked Sales Order found for Booking Entry '{booking_entry_id}'."}

        customer = update_customer_status(booking_entry_id, black_list, yellow_list, remarks)

        stock_response = create_stock_entry_on_return(booking_entry_id, item_warehouses)
        
        remark_responses = []
        if item_remarks:
            for item in item_remarks:
                if "item_name" in item and "remark" in item:
                    remark_responses.append(add_remark_to_item(item["item_name"], item["remark"]))
        
        if not additional_charges:
            return {
                "stock_response": stock_response, 
                "customer": customer,
                "remark_responses": remark_responses
            }

        sales_order = frappe.get_doc("Sales Order", booking_entry.sales_order)
        sales_invoice = get_mapped_doc("Sales Order", sales_order.name, {
            "Sales Order": {
                "doctype": "Sales Invoice",
                "field_map": {
                    "name": "sales_order",
                    "customer": "customer",
                    "custom_rental_from_date": "custom_rental_from_date",
                    "custom_rental_to_date": "custom_rental_to_date",
                    "custom_actual_to_date": "custom_actual_to_date"
                }
            },
            "Booking Details": {
                "doctype": "Booking Details SAL",
                "field_map": {
                    "rental_item_id": "rental_item_id",
                    "item_name": "item_name",
                    "pricelist_name": "pricelist_name",
                    "price": "price",
                    "quantity": "quantity",
                    "amount": "amount",
                }
            }
        }, ignore_permissions=True)

        sales_invoice.custom_booking_entry = booking_entry_id
        sales_invoice.due_date = frappe.utils.nowdate()

        total_amount = sum(item.amount for item in sales_invoice.items)
        
        # Check if the additional charges are valid items
        for item in additional_charges:
            if not frappe.db.exists('Item', item):
                return {"error": f"Item '{item}' does not exist."}
                
        additional_charge_items = frappe.get_all(
            'Item', 
            filters={'item_group': 'Services', 'item_name': ['in', additional_charges]}, 
            fields=['item_code', 'item_name', 'standard_rate']
        )

        for charge in additional_charge_items:
            sales_invoice.append("items", {
                "item_code": charge.item_code,
                "item_name": charge.item_name,
                "qty": 1,
                "rate": charge.standard_rate,
                "amount": charge.standard_rate
            })
            total_amount += float(charge.standard_rate or 0)  # Ensure standard_rate is treated as float

        sales_invoice.flags.ignore_permissions = True
        sales_invoice.save()
        sales_invoice.submit()
        frappe.db.commit()

        return {
            "message": f"Sales Invoice '{sales_invoice.name}' created successfully for Booking Entry '{booking_entry_id}'.\n{stock_response['message']}.\n {customer['message']}",
            "sales_invoice_name": sales_invoice.name,
            "stock_response":stock_response,
            "total_amount": total_amount,
            "remark_responses": remark_responses
        }

    except Exception as e:
        frappe.log_error(frappe.get_traceback(), "Create Sales Invoice from Booking Entry Error")
        return {"error": f"An error occurred: {str(e)}"}
#function to update stock movement
@frappe.whitelist(allow_guest=True)
def create_stock_entry_on_return(booking_entry_id, item_warehouses=None):
    if not booking_entry_id or not frappe.db.exists('Booking Entry', booking_entry_id):  
        frappe.throw("Booking Entry not Found")
        
    if not frappe.db.exists('Warehouse', {'custom_is_customer_warehouse': 1}):
        frappe.throw(
            _("Customer Warehouse must be set before proceeding."),
            title=_("Validation Error"),
            exc=frappe.ValidationError
        )

    customer_warehouse = frappe.db.get_value('Warehouse', {'custom_is_customer_warehouse': 1}, 'name')
    doc = frappe.get_doc('Booking Entry', booking_entry_id)

    # Fetch warehouse associated with Rental Services item in Sales Order
    rental_item_wrh = frappe.db.get_all(
        'Sales Order Item',
        filters={'parent': doc.sales_order, 'item_code': 'Rental Services'},
        fields=['warehouse'],
        pluck='warehouse'
    )

    if not rental_item_wrh:
        frappe.throw(_("No rental item warehouse found. Stock Entry creation failed."))


    item_wrh = rental_item_wrh[0] if rental_item_wrh else None # Safe access after checking non-empty list

    # Create Stock Entry
    stock_entry = frappe.new_doc('Stock Entry')
    stock_entry.stock_entry_type = 'Material Transfer'
    stock_entry.posting_date = nowdate()
    stock_entry.from_warehouse = customer_warehouse
    stock_entry.to_warehouse = item_wrh
    stock_entry.custom_booking_entry = booking_entry_id
    stock_entry.custom_is_return = 1

    # for rental_item in item_warehouses:
    #     stock_item = frappe.get_doc('Item',rental_item.get("rental_item_id"))
    #     if stock_item.is_stock_item:
    #         if rental_item.get("warehouse"):
    #             item_warehouse = rental_item.get("warehouse")
    #         else:
    #             item_warehouse = item_wrh

    #         stock_entry.append('items', {
    #             'item_code': rental_item.get("rental_item_id"),
    #             'qty': rental_item.get("quantity"),
    #             'uom': 'Nos',
    #             's_warehouse': customer_warehouse,
    #             't_warehouse': item_warehouse,
    #             'allow_zero_valuation_rate': 1
    #         })
        
    for rental_item in doc.rental_items:
        stock_item = frappe.get_doc('Item',rental_item.get("rental_item_id"))
        if stock_item.is_stock_item:
            if item_warehouses:
                item_warehouse = next(
                    (itwr['warehouse'] for itwr in item_warehouses if itwr['rental_item_id'] == rental_item.get("rental_item_id")),
                    item_wrh
                )
            else:
                item_warehouse = item_wrh

            stock_entry.append('items', {
                'item_code': rental_item.get("rental_item_id"),
                'qty': rental_item.get("quantity"),
                'uom': 'Nos',
                'basic_rate': rental_item.get("price"),
                'amount': rental_item.get("amount"),
                's_warehouse': customer_warehouse,
                't_warehouse': item_warehouse,
                'allow_zero_valuation_rate': 1
            })
    stock_entry.flags.ignore_permissions = True                      
    stock_entry.insert()
    stock_entry.submit()
    frappe.db.commit()
    
    if stock_entry:
        status = update_status(booking_entry_id=booking_entry_id)

    return {
        "message": f"Stock Entry '{stock_entry.name}' created successfully.",
        "stock_entry": stock_entry.name,
        "booking_entry" : f"Booking Entry status updated to {status}.",
    }


# function to filter warehouses
@frappe.whitelist(allow_guest=True)
def get_filtered_warehouses():
    warehouses = frappe.get_all(
        "Warehouse",
        filters={"custom_ecommerce_warehouse": 1},
        fields=["name"],
        pluck='name'
    )
    return {"status_code": 200, "warehouses": warehouses}

# function to update customer blacklist or yellowlist
def update_customer_status(booking_entry_id, black_list=None, yellow_list=None, remarks=None):
    if black_list and yellow_list:
        frappe.throw(_("A customer cannot be both blacklisted and yellow-listed. Choose one."))
    if not frappe.db.exists("Booking Entry", booking_entry_id):
        return {"error": f"Booking Entry '{booking_entry_id}' does not exist."}

    customer_name = frappe.db.get_value("Booking Entry", booking_entry_id, "customer")

    if not customer_name:
        return {"error": f"Booking Entry '{booking_entry_id}' does not have a linked customer."}
    frappe.db.set_value("Customer", customer_name, {
        "custom_black_list": 1 if black_list else 0,
        "custom_yellow_list": 1 if yellow_list else 0,
        "custom_remarks": remarks or ""
    })
    frappe.db.commit() 

    return {
        "status": "success",
        "message": f"Customer '{customer_name}' updated successfully.",
        "data": {
            "black_list": black_list if black_list else 0,
            "yellow_list": yellow_list if yellow_list else 0,
            "remarks": remarks or "",
        }
    }

# function to show additional charges
@frappe.whitelist(allow_guest=True)
def get_items_by_group():
    try:
        items = frappe.get_all(
            'Item', 
            filters={
                'item_group': 'Services',
                'item_name': ['!=', 'Rental Services']
            }, 
            fields=['item_code', 'item_name']  
        )

        for item in items:
            item_price = frappe.db.get_value('Item Price', {'item_code': item['item_code']}, 'price_list_rate')
            item['item_price'] = item_price
            del item['item_name']  

        return {
            "status": "success",
            "data": items
        }
    except Exception as e:
        return {
            "status": "error",
            "message": str(e)
        }
    
# function to update item remarks
def add_remark_to_item(item_name, remark):
    if not item_name or not remark:
        return {"success": False, "message": "Item name and remark cannot be empty."}
    
    try:
        item_doc = frappe.get_doc("Item", item_name)
        item_doc.add_comment("Comment", remark)
        return {"success": True, "message": "Remark added to item comments successfully."}
    except frappe.DoesNotExistError:
        return {"success": False, "message": f"Item {item_name} does not exist."}
    except Exception as e:
        return {"success": False, "message": str(e)}

def update_status(booking_entry_id):
    remaining_items = get_remaining_items(booking_entry_id)
    sales_invoice = frappe.db.get_value('Sales Invoice', {'custom_booking_entry': booking_entry_id}, 'name')
    documents = frappe.db.get_all('Rental Security Document Type', {'parent': sales_invoice}, ['status'])
    all_closed = all(doc['status'] == 'Closed' for doc in documents)
    
    status = None
    if remaining_items:
        status = 'Partially Returned'
    elif all_closed and not remaining_items:
        status = 'Returned'
    elif not all_closed and not remaining_items:
        status = 'Document pending to return'

    if status:
        # Update the status field directly in the database
        frappe.db.sql("""
            UPDATE `tabBooking Entry`
            SET status = %s
            WHERE name = %s
        """, (status, booking_entry_id))
        frappe.db.commit()

    return status

def get_remaining_items(booking_entry_id):
    # Fetch issued quantities from Stock Entry where Booking Entry ID is linked
    issued_items = frappe.db.sql("""
        SELECT sei.item_code, SUM(sei.qty) AS issued_qty
        FROM `tabStock Entry Detail` sei
        JOIN `tabStock Entry` se ON sei.parent = se.name
        WHERE se.custom_booking_entry = %s AND se.stock_entry_type = 'Material Transfer' AND se.docstatus = 1 AND se.custom_is_return = 0
        GROUP BY sei.item_code
    """, (booking_entry_id,), as_dict=True)

    # Fetch returned quantities from return entries
    returned_items = frappe.db.sql("""
        SELECT sei.item_code, SUM(sei.qty) AS returned_qty
        FROM `tabStock Entry Detail` sei
        JOIN `tabStock Entry` se ON sei.parent = se.name
        WHERE se.custom_booking_entry = %s AND se.stock_entry_type = 'Material Transfer' AND se.docstatus = 1 AND se.custom_is_return = 1
        GROUP BY sei.item_code
    """, (booking_entry_id,), as_dict=True)

    # Convert to dict for easy lookup
    issued_dict = {item["item_code"]: item["issued_qty"] for item in issued_items}
    returned_dict = {item["item_code"]: item["returned_qty"] for item in returned_items}

    # Calculate remaining quantity for each item
    remaining_items = []
    for item_code, issued_qty in issued_dict.items():
        returned_qty = returned_dict.get(item_code, 0)
        remaining_qty = issued_qty - returned_qty
        
        if returned_qty != issued_qty:
            remaining_items.append({
                "item_code": item_code,
                "remaining_qty": remaining_qty
            })
    return remaining_items