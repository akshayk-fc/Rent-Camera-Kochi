import frappe
from frappe import _
from frappe.integrations.google_oauth import GoogleOAuth
from frappe.model.document import Document
from frappe.integrations.doctype.google_contacts.google_contacts import sync

@frappe.whitelist()
def contact_sync(doc,method=None):
	doc=frappe.get_doc('Google Contacts',{'is_default':1})
	return sync(g_contact=doc.name)

@frappe.whitelist()
def validate_is_default(doc,method=None):
	print("aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa")
	if frappe.db.exists('Google Contacts',{'custom_is_default':1}):
		frappe.throw('Default Google Contacts Already Exists')