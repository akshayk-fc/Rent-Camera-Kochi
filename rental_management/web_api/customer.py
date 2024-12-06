import frappe

@frappe.whitelist(allow_guest=True)
def customer_list():
    cus_name=[]
    cus_phoneno=[]
    cus_list=frappe.db.get_all("Customer",fields=["*"])       
    frappe.local.response['customers']=cus_list
    for i in cus_list:
        cus_name.append(i.customer_name)                         
        if i.get('mobile_no'):
            cus_phoneno.append(i.mobile_no)                      
