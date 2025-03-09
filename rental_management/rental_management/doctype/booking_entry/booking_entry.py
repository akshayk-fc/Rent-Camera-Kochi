import frappe
from frappe.model.document import Document

class BookingEntry(Document):
    def on_update(self):
       for doc in self.get('custom_rental_security_documents'):
           if doc.status == 'Closed':
               for item in self.get('custom_rental_items'):
                   if item.returned_item == 0:
                       frappe.throw('Please return all items before closing the security document')
                    
               
           
    

