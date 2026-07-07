// Copyright (c) 2024, nakul@faircodetech.com and contributors
// For license information, please see license.txt

frappe.ui.form.on("Booking Entry", {
  refresh(frm) {

    //if (frm.doc.docstatus !== 1) return;




    if (frm.doc.docstatus === 1) {
      frm.add_custom_button(__("Add Payment"), function () {
        frappe.call({
          method:
            "rental_management.rental_management.paymententry.create_payment_entry",
          args: {
            booking_id: frm.doc.name,
          },
          callback: function (response) {
            if (response.message) {
              frappe.msgprint(
                __("Payment Entry {0} has been created.", [response.message])
              );
              frappe.set_route("Form", "Payment Entry", response.message);
            } else {
              frappe.msgprint(__("Error creating Payment Entry."));
            }
          },
        });
      });
    }
  },
  refresh(frm) {
    //console.log("Booking Entry status:", frm.doc.status);
    // if (frm.doc.custom_returned_early) {
    //         frm.dashboard.add_indicator(__("Returned Early"), "orange");
    //         return;
    // }
    // frm.add_custom_button(__("Mark Early Return"), () => {
    //         show_early_return_dialog(frm);
    // }).addClass("btn-warning");

    // Show button only when the status is 'Reserved'
    if (frm.doc.status === "Reserved") {
      //console.log("Adding Cancel Booking button for status:", frm.doc.status);
      frm
        .add_custom_button(__("Cancel Booking"), function () {
            frappe.call({
                method: "rental_management.web_api.cancel_booking.generate_whatsapp_otp",
                args: {
                    booking_entry_names: JSON.stringify([frm.doc.name]),
                    action: "cancel_booking"
                },
                freeze: true,
                freeze_message: __("Sending OTP to WhatsApp..."),
                callback: function(r) {
                    if (r.message && r.message.status === "success") {
                        let phone = r.message.phone;
                        show_cancel_otp_dialog(frm, phone);
                    }
                }
            });
        })
        .addClass("btn-dark");
    }
//   #code added for Mark as Rented button

    if (frm.doc.docstatus === 1 && frm.doc.status === "Reserved") {

        frm.add_custom_button(__("Mark as Rented"), function () {
            frappe.call({
                method: "rental_management.web_api.cancel_booking.generate_whatsapp_otp",
                args: {
                    booking_entry_names: JSON.stringify([frm.doc.name]),
                    action: "mark_as_rented"
                },
                freeze: true,
                freeze_message: __("Sending OTP to WhatsApp..."),
                callback: function(r) {
                    if (r.message && r.message.status === "success") {
                        let phone = r.message.phone;
                        show_otp_dialog(frm, phone);
                    }
                }
            });
        });
    }
  },
  before_cancel(frm) {
    if (!frm.otp_verified) {
      frappe.call({
          method: "rental_management.web_api.cancel_booking.generate_whatsapp_otp",
          args: {
              booking_entry_names: JSON.stringify([frm.doc.name]),
              action: "cancel_booking"
          },
          freeze: true,
          freeze_message: __("Sending OTP to WhatsApp..."),
          callback: function(r) {
              if (r.message && r.message.status === "success") {
                  let phone = r.message.phone;
                  show_cancel_otp_dialog(frm, phone);
              }
          }
      });
      return false; // Intercept and block the standard cancellation
    }
  }
});


/* function show_early_return_dialog(frm) {
    const d = new frappe.ui.Dialog({
        title: __("Mark Early Return"),
        fields: [
            {
                fieldname: "info_html",
                fieldtype: "HTML",
                options: `<div class="text-muted small" style="margin-bottom:10px;">
                    Current Rental To: <b>${frappe.datetime.str_to_user(frm.doc.rental_to_date)}</b><br>
                    This will cancel the linked Quotation, Sales Order, and Sales Invoice,
                    then re-amend them with the new return date.
                </div>`,
            },
            {
                fieldname: "custom_returned_early",
                label: __("Confirm: Product Returned Earlier"),
                fieldtype: "Check",
                default: 0,
                reqd: 1,
            },
            {
                fieldname: "early_return_date",
                label: __("Actual Return Date & Time"),
                fieldtype: "Datetime",
                reqd: 1,
                //default: frappe.datetime.now_datetime(),
                depends_on: "custom_returned_early",
                mandatory_depends_on: "custom_returned_early",
            },
        ],
        primary_action_label: __("Confirm Early Return"),
        primary_action(values) {
            if (!values.custom_returned_early) {
                frappe.msgprint(__("Please tick the confirmation checkbox."));
                return;
            }
            frappe.confirm(
                __("This will cancel and amend BE {0} along with its linked documents. Continue?", [frm.doc.name]),
                () => {
                    frappe.dom.freeze(__("Processing early return..."));
                    frappe.call({
                        method: "rental_management.rental_management.doctype.booking_entry.booking_entry.mark_early_return2",
                        args: {
                            booking_entry: frm.doc.name,
                            early_return_date: values.early_return_date,
                        },
                        callback: (r) => {
                            frappe.dom.unfreeze();
                            if (r.message) {
                                d.hide();
                                frappe.show_alert({
                                    message: __("Redirecting to amended Booking Entry {0}", [r.message]),
                                    indicator: "green",
                                });
                                frappe.set_route("Form", "Booking Entry", r.message);
                            }
                        },
                        error: () => frappe.dom.unfreeze(),
                    });
                }
            );
        },
    });
    d.show();
} */

function show_early_return_dialog(frm) {
    const d = new frappe.ui.Dialog({
        title: __("Mark Early Return"),
        fields: [
            {
                fieldname: "info_html",
                fieldtype: "HTML",
                options: `<div class="text-muted small" style="margin-bottom:10px;">
                    Current Rental To: <b>${frappe.datetime.str_to_user(frm.doc.rental_to_date)}</b><br>
                    This will cancel the linked Quotation, Sales Order, and Sales Invoice,
                    then re-amend them with the new return date.
                </div>`,
            },
            {
                fieldname: "custom_returned_early",
                label: __("Confirm: Product Returned Earlier"),
                fieldtype: "Check",
                default: 0,
                onchange() {
                    const checked = d.get_value("custom_returned_early");
                    // Manually toggle visibility and required state
                    if (checked) {
                        d.set_df_property("early_return_date", "hidden", 0);
                        d.set_df_property("early_return_date", "reqd", 1);
                    } else {
                        d.set_df_property("early_return_date", "hidden", 1);
                        d.set_df_property("early_return_date", "reqd", 0);
                        d.set_value("early_return_date", ""); // Clear value when hidden
                    }
                },
            },
            {
                fieldname: "early_return_date",
                label: __("Actual Return Date & Time"),
                fieldtype: "Datetime",
                hidden: 1,   // Hidden by default, shown via onchange above
                reqd: 0,     // Not required by default
            },
        ],
        primary_action_label: __("Confirm Early Return"),
        primary_action(values) {
            if (!values.custom_returned_early) {
                frappe.msgprint(__("Please tick the confirmation checkbox."));
                return;
            }
            // Extra safety check since we manage reqd manually
            if (!values.early_return_date) {
                frappe.msgprint(__("Please enter the Actual Return Date & Time."));
                return;
            }
            frappe.confirm(
                __("This will cancel and amend BE {0} along with its linked documents. Continue?", [frm.doc.name]),
                () => {
                    frappe.dom.freeze(__("Processing early return..."));
                    frappe.call({
                        method: "rental_management.rental_management.doctype.booking_entry.booking_entry.mark_early_return2",
                        args: {
                            booking_entry: frm.doc.name,
                            early_return_date: values.early_return_date,
                        },
                        callback: (r) => {
                            frappe.dom.unfreeze();
                            if (r.message) {
                                d.hide();
                                frappe.show_alert({
                                    message: __("Redirecting to amended Booking Entry {0}", [r.message]),
                                    indicator: "green",
                                });
                                frappe.set_route("Form", "Booking Entry", r.message);
                            }
                        },
                        error: () => frappe.dom.unfreeze(),
                    });
                }
            );
        },
    });
    d.show();
}

function show_otp_dialog(frm, phone) {
    const d = new frappe.ui.Dialog({
        title: __("WhatsApp OTP Verification"),
        fields: [
            {
                fieldname: "info_html",
                fieldtype: "HTML",
                options: `<div class="text-muted small" style="margin-bottom:10px;">
                    Enter the 4-digit OTP sent to WhatsApp number: <b>${phone}</b>
                </div>`,
            },
            {
                fieldname: "otp",
                label: __("Enter OTP"),
                fieldtype: "Data",
                reqd: 1,
            }
        ],
        primary_action_label: __("Verify"),
        primary_action(values) {
            let otp = values.otp;
            if (!otp || otp.length !== 4 || !/^\d+$/.test(otp)) {
                frappe.msgprint(__("OTP must be exactly 4 digits."));
                return;
            }
            
            frappe.call({
                method: "rental_management.web_api.cancel_booking.verify_whatsapp_otp",
                args: {
                    phone: phone,
                    otp: otp
                },
                freeze: true,
                freeze_message: __("Verifying OTP..."),
                callback: function(r) {
                    if (r.message && r.message.verified) {
                        d.hide();
                        frappe.show_alert({ message: __("OTP Verified Successfully"), indicator: "green" });
                        
                        // Proceed to mark as rented
                        frappe.call({
                            method: "rental_management.rental_management.doctype.booking_entry.booking_entry.mark_as_rented",
                            args: { booking_id: frm.doc.name },
                            freeze: true,
                            freeze_message: __("Updating Status..."),
                            callback: function(r2) {
                                if (!r2.exc) {
                                    frappe.show_alert({ message: __("Booking marked as Rented"), indicator: "green" });
                                    frm.reload_doc();
                                }
                            }
                        });
                    }
                }
            });
        }
    });
    
    // Disable verify button initially
    d.get_primary_btn().prop("disabled", true);
    
    // Listen for keyup to enforce numeric & 4-digit validation live
    d.$wrapper.find('input[data-fieldname="otp"]').on('input', function() {
        let val = $(this).val();
        val = val.replace(/\\D/g, "");
        if (val.length > 4) val = val.substring(0, 4);
        $(this).val(val);
        d.set_value("otp", val); // sync with dialog state
        
        if (val.length === 4) {
            d.get_primary_btn().prop("disabled", false);
        } else {
            d.get_primary_btn().prop("disabled", true);
        }
    });

    d.show();
}

function show_cancel_otp_dialog(frm, phone) {
    const d = new frappe.ui.Dialog({
        title: __("Verify WhatsApp OTP"),
        fields: [
            {
                fieldname: "info_html",
                fieldtype: "HTML",
                options: `<div class="text-muted small" style="margin-bottom:10px;">
                    Enter the 4-digit OTP sent to WhatsApp number: <b>${phone}</b>
                </div>`,
            },
            {
                fieldname: "otp",
                label: __("OTP"),
                fieldtype: "Data",
                reqd: 1,
            }
        ],
        primary_action_label: __("Verify"),
        primary_action(values) {
            let otp = values.otp;
            if (!otp || otp.length !== 4 || !/^\d+$/.test(otp)) {
                frappe.msgprint(__("OTP must be exactly 4 digits."));
                return;
            }
            
            frappe.call({
                method: "rental_management.web_api.cancel_booking.verify_whatsapp_otp",
                args: { phone: phone, otp: otp },
                freeze: true,
                freeze_message: __("Verifying OTP..."),
                callback: function(r) {
                    if (r.message && r.message.verified) {
                        d.hide();
                        frappe.show_alert({ message: __("OTP Verified Successfully"), indicator: "green" });
                        
                        frm.otp_verified = true;
                        
                        // Proceed to cancel using the custom backend function natively expected by "Cancel Booking"
                        frappe.call({
                            method: "rental_management.rental_management.doctype.booking_entry.booking_entry.cancel_booking_entry",
                            args: { booking_id: frm.doc.name },
                            freeze: true,
                            freeze_message: __("Cancelling booking..."),
                            callback: function(r2) {
                                if (!r2.exc) {
                                    frappe.show_alert({ message: __("Booking Cancelled"), indicator: "green" });
                                    frm.reload_doc();
                                } else {
                                    frappe.msgprint(__("Error cancelling booking."));
                                }
                            }
                        });
                    }
                }
            });
        }
    });
    
    // Disable verify button initially
    d.get_primary_btn().prop("disabled", true);
    
    // Listen for keyup to enforce numeric & 4-digit validation live
    d.$wrapper.find('input[data-fieldname="otp"]').on('input', function() {
        let val = $(this).val();
        val = val.replace(/\D/g, "");
        if (val.length > 4) val = val.substring(0, 4);
        $(this).val(val);
        d.set_value("otp", val);
        
        if (val.length === 4) {
            d.get_primary_btn().prop("disabled", false);
        } else {
            d.get_primary_btn().prop("disabled", true);
        }
    });

    d.show();
}
