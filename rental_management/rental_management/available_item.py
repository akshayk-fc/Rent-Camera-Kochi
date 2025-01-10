import frappe
from datetime import datetime


# def test():
#     items=frappe.get_all("Item",filters={'custom_show_in_rental_screen':1},fields=['name'])
#     frappe.local.response['item']=items

        
    # def check_car_availability(car_name, from_date, to_date):	
    # query = frappe.db.sql(f"""
    #                     SELECT
    #                         item.name AS name,
    #                         item.item_name AS item_name,
    #                         bd.status AS status,
    #                         bd.from_date AS reserved_from_date,
    #                         bd.to_date AS reserved_to_date,
    #                         bd.status AS status
    #                     FROM
    #                         tabItem item
    #                     INNER JOIN
    #                         tabBooking Details bd ON bd.parent = item.name
    #                     WHERE
    #                         (bd.status = 'Delivered' OR bd.status = 'Booked')
    #                         AND (
    #                             (bd.from_date > '{from_date}' AND bd.from_date < '{to_date}')
    #                             OR (bd.to_date > '{from_date}' AND bd.to_date < '{to_date}')
    #                             OR (bd.from_date < '{from_date}' AND bd.to_date > '{to_date}')
    #                             )
    #                         AND item.name = '{car_name}'
    #                         """, as_dict=True)	
    # return query
@frappe.whitelist(allow_guest=True)
def get_item_availability(start_datetime, end_datetime):
    items = frappe.get_all(
        "Item",
        filters={"custom_show_in_rental_screen": 1},
        fields=["item_code", "item_name"],
        order_by="item_name ASC"
    )
    item_availability = {item["item_name"] for item in items}
    #frappe.local.response['items']=item_availability

    rental_entries = frappe.db.sql(
    """
    SELECT
        rbe.name AS booking_entry_name,
        rbe.status,
        rbed.rental_item_id
    FROM
        `tabBooking Entry` AS rbe
    JOIN
        `tabBooking details Table` AS rbed
    ON
        rbe.name = rbed.parent
    WHERE
        rbe.status IN ('Reserved', 'Rented')
        AND (
            (rbe.rental_from_date BETWEEN %(start_datetime)s AND %(end_datetime)s) OR
            (rbe.actual_to_date BETWEEN %(start_datetime)s AND %(end_datetime)s) OR
            (rbe.rental_from_date <= %(start_datetime)s AND rbe.actual_to_date >= %(end_datetime)s)
        )
    """,
    {
        "start_datetime": start_datetime,
        "end_datetime": end_datetime,
    },
    as_dict=True
    )
    reserved=[]
    rented=[]
    for r in rental_entries:
        if r.status=="Reserved":
            reserved.append(r.rental_item_id)
        else:
            rented.append(r.rental_item_id)

    reserved_or_rented_items = [entry["rental_item_id"] for entry in rental_entries]    
    available_items = list(set(item_availability) - set(reserved_or_rented_items))
    total_items=available_items+reserved_or_rented_items



    #frappe.local.response['available items']=rental_entries
    frappe.local.response['rented or reserved']=available_items

    
    # # Step 3: Create a dictionary to track item statuses
    # item_status = {item["item_code"]: "Available" for item in items}

    # # Update the status for items in rental entries
    # for entry in rental_entries:
    #     item_code = entry["item_code"]
    #     status = entry["status"]
    #     item_status[item_code] = status  # Override 'Available' with 'Reserved' or 'Rented'

    # # Step 4: Create a final list of items with their status
    # final_list = []
    # for item in items:
    #     item_code = item["item_code"]
    #     final_list.append({
    #         "item_code": item_code,
    #         "item_name": item["item_name"],
    #         "status": item_status[item_code]
    #     })
    # frappe.local.response['result']=final_list

