import frappe

@frappe.whitelist(allow_guest=True)
def customer_list():
    cus_name=[]
    cus_phoneno=[]
    cus_list=frappe.db.get_all("Customer",fields=["*"])    
    frappe.local.response['customers']=cus_list
    for i in cus_list:
        cus_name.append(i.name)      
        frappe.local.response['names']=cus_name                   
        if i.get('mobile_no'):
            cus_phoneno.append(i.mobile_no)                      
        # for index, customer in enumerate(cus_list, start=1):
        #     customer["index_number"] = f"{index:04d}" 
