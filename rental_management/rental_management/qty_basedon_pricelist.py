import frappe
from frappe import _ 
from frappe.model.document import Document
from datetime import datetime
import math


@frappe.whitelist(allow_guest=True)
def price_list_qty(item_code,price_list,pickup_date,return_date):
    rate=frappe.get_value("Item Price",{'item_code':item_code,'price_list':price_list},'price_list_rate')
    frappe.local.response['rate']=rate
    if not rate:
        frappe.local.response['error']="Price rate not found for the given item"
    valid_time=frappe.get_value("Price List",{'name':price_list},'custom_valid_hour')
    valid_time=int(valid_time)
    try:
        from_date = datetime.strptime(pickup_date, '%Y-%m-%d %H:%M:%S')
        to_date = datetime.strptime(return_date, '%Y-%m-%d %H:%M:%S')
    except ValueError:
        frappe.local.response['error'] = "Invalid date format. Expected format: YYYY-MM-DD HH:MM:SS"
        return
    actual_time= (to_date-from_date).total_seconds()/3600   
    quantity= actual_time/valid_time
    rounded_qty=math.ceil(quantity)        #quantity
    tot_rate=rounded_qty*rate              #rate based on the quantity
    frappe.local.response['the total rate ']=tot_rate
    frappe.local.response['the quantity']=rounded_qty

#rate and quantity based on actual return date
@frappe.whitelist(allow_guest=True)
def qty_return(item_code,price_list,pickup_date,actual_return_date):
    rate=frappe.get_value("Item Price",{'item_code':item_code,'price_list':price_list},'price_list_rate')
    frappe.local.response['rate']=rate
    if not rate:
        frappe.local.response['error']="Price rate not found for the given item"
    valid_time=frappe.get_value("Price List",{'name':price_list},'custom_valid_hour')
    valid_time=int(valid_time)
    try:
        from_date = datetime.strptime(pickup_date, '%Y-%m-%d %H:%M:%S')
        to_date = datetime.strptime(actual_return_date, '%Y-%m-%d %H:%M:%S')
    except ValueError:
        frappe.local.response['error'] = "Invalid date format. Expected format: YYYY-MM-DD HH:MM:SS"
        return
    actual_time= (to_date-from_date).total_seconds()/3600   
    quantity= actual_time/valid_time
    rounded_qty=math.ceil(quantity)        #quantity based on actual return date
    tot_rate=rounded_qty*rate              #rate based on the quantity
    frappe.local.response['the total rate ']=tot_rate
    frappe.local.response['the quantity']=rounded_qty