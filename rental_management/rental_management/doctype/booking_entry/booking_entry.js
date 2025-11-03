// Copyright (c) 2024, nakul@faircodetech.com and contributors
// For license information, please see license.txt

frappe.ui.form.on("Booking Entry", {
  refresh(frm) {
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
    // Show button only when the status is 'Reserved'
    if (frm.doc.status === "Reserved") {
      frm
        .add_custom_button(__("Cancel Booking"), function () {
          frappe.confirm(
            __("Are you sure you want to cancel this booking?"),
            function () {
              frappe.call({
                method:
                  "rental_management.rental_management.doctype.booking_entry.booking_entry.cancel_booking_entry",
                args: {
                  booking_id: frm.doc.name,
                },
                freeze: true,
                freeze_message: __("Cancelling booking..."),
                callback: function (response) {
                  if (response.message) {
                    frappe.msgprint(
                      __("Booking {0} has been cancelled successfully.", [
                        frm.doc.name,
                      ])
                    );
                    frm.reload_doc();
                  } else {
                    frappe.msgprint(__("Error cancelling booking."));
                  }
                },
              });
            }
          );
        })
        .addClass("btn-dark");
    }
  },
});

//Rental security document verification in booking entry
frappe.ui.form.on("Rental Security Document Type", {
  status: function (frm, cdt, cdn) {
    let row = locals[cdt][cdn];

    if (row.status === "Closed") {
      frappe.call({
        method:
          "rental_management.rental_management.doctype.booking_entry.booking_entry.send_otp",
        args: { booking_entry_id: frm.doc.name },
        callback: function (response) {
          if (response.message.status === "success") {
            frappe.show_alert(response.message.message);
            show_otp_dialog(frm, response.message.phone);
          } else {
            frappe.show_alert(__("Failed to send OTP."));
          }
        },
        error: function (err) {
          frappe.msgprint({
            title: __("Error"),
            indicator: "red",
            message: err.message,
          });
          frappe.model.set_value(row.doctype, row.name, "status", "Open");
        },
      });
    }
  },
});

function show_otp_dialog(frm, phone) {
  let dialog = new frappe.ui.Dialog({
    title: __("OTP Verification"),
    fields: [
      {
        label: __("Phone"),
        fieldname: "phone",
        fieldtype: "Data",
        read_only: 1,
        default: phone,
      },
      { label: __("OTP"), fieldname: "otp", fieldtype: "Data", reqd: 1 },
    ],
    primary_action: function () {
      let otp_value = dialog.get_value("otp");
      if (!otp_value) {
        frappe.show_alert(__("Please enter the OTP."));
        return;
      }
      verify_otp(phone, otp_value, frm, dialog);
    },
    primary_action_label: __("Verify"),
  });
  dialog.show();
}

function verify_otp(phone, otp, frm, dialog) {
  frappe.call({
    method:
      "rental_management.rental_management.doctype.booking_entry.booking_entry.verify_otp",
    args: { phone: phone, otp: otp, booking_entry_id: frm.doc.name },
    callback: function (response) {
      if (response.message.verified) {
        frappe.show_alert(__("OTP Verified!"));
        dialog.hide();
        frm.set_value("security_document_status", "Document Returned");
        frm.save();
      } else {
        frappe.show_alert(__("Invalid OTP. Try again."));
      }
    },
  });
}
