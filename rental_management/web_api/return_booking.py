import frappe
from frappe import _
from frappe.utils import nowdate
from frappe.model.mapper import get_mapped_doc


#function to create sales invoice only if additional charges applied
@frappe.whitelist(allow_guest=True)
def create_sales_invoice_from_booking(booking_entry_id, additional_charges=None, item_warehouses = None, black_list=None, yellow_list=None, remarks=None):
    try:
        if not frappe.db.exists("Booking Entry", booking_entry_id):
            return {"error": f"Booking Entry '{booking_entry_id}' does not exist."}

        booking_entry = frappe.get_doc("Booking Entry", booking_entry_id)
        if not booking_entry.sales_order:
            return {"error": f"No linked Sales Order found for Booking Entry '{booking_entry_id}'."}

        customer = update_customer_status(booking_entry_id, black_list, yellow_list, remarks)

        stock_response = create_stock_entry_on_return(booking_entry_id, item_warehouses=None)
        
        if not additional_charges:
            return stock_response, customer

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
            total_amount += charge.standard_rate  

        sales_invoice.insert(ignore_permissions=True)
        # sales_invoice.submit()

        return {
            "message": f"Sales Invoice '{sales_invoice.name}' created successfully for Booking Entry '{booking_entry_id}'.\n{stock_response['message']}.\n {customer['message']}",
            "sales_invoice_name": sales_invoice.name,
            "total_amount": total_amount
        }

    except Exception as e:
        frappe.log_error(frappe.get_traceback(), "Create Sales Invoice from Booking Entry Error")
        return {"error": f"An error occurred: {str(e)}"}


#function to update stock movement
def create_stock_entry_on_return(booking_entry_id, item_warehouses=None):
    if not booking_entry_id or not frappe.db.exists('Booking Entry',booking_entry_id):  
        frappe.throw("Booking Entry not Found")
        
        
    if not frappe.db.exists('Warehouse',{'custom_is_customer_warehouse':1}):
        frappe.throw(
            _("Customer Warehouse must be set before proceeding."),
            title=_("Validation Error"),
            exc=frappe.ValidationError
        )

    customer_warehouse = frappe.db.get_value('Warehouse',{'custom_is_customer_warehouse':1},['name'])
    doc = frappe.get_doc('Booking Entry',booking_entry_id)
    rental_item_wrh = frappe.db.get_all('Sales Order Item',
                {'parent':doc.sales_order,'item_code':'Rental Services'},['warehouse'],pluck='warehouse')

    if rental_item_wrh :
        item_wrh = rental_item_wrh[0]
        stock_entry = frappe.new_doc('Stock Entry')
        stock_entry.stock_entry_type = 'Material Transfer'
        stock_entry.posting_date = nowdate()
        stock_entry.from_warehouse = customer_warehouse
        stock_entry.to_warehouse =  item_wrh

        for rental_item in doc.rental_items:
            if item_warehouses:
                item_warehouse = next((itwr['warehouse'] for itwr in item_warehouses if itwr['rental_item_id'] == rental_item.get("rental_item_id")),item_wrh)
            else :
                item_warehouse = item_wrh
                
            stock_entry.append('items', {
                'item_code': rental_item.get("rental_item_id"),  
                'qty': rental_item.get("quantity"), 
                'uom': 'Nos',  
                'basic_rate': rental_item.get("price"),  
                'amount': rental_item.get("amount") ,
                's_warehouse': customer_warehouse,
                't_warehouse': item_warehouse,
                'allow_zero_valuation_rate': 1
            })

        stock_entry.insert()
        stock_entry.submit()
        frappe.db.commit()

        return {
             "message": f"Stock Entry '{stock_entry.name}' created successfully.",
            "stock_entry":stock_entry.name
        }
    else :
        return {
            "message": "Failed to create Stock Entry.",
        }


#function to filter warehouses
@frappe.whitelist(allow_guest=True)
def get_filtered_warehouses():
    warehouses = frappe.get_all(
        "Warehouse",
        filters={"warehouse_name": ["not like", "Services%"]},
        fields=["warehouse_name"]
    )
    return warehouses

#function to update customer blacklist or yellowlist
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


#function to show additional charges
@frappe.whitelist()
def get_items_by_group():
    items = frappe.get_all(
        'Item', 
        filters={
            'item_group': 'Services',
            'item_name': ['!=', 'Rental Services']
        }, 
        fields=['item_name']
    )
    return items
