// frappe.ui.form.on('Contact', {
//     setup: function(frm) {
//         // Store the initial state of the phone_nos child table
//         frm._previous_phone_nos = frm.doc.phone_nos ? frm.doc.phone_nos.map(row => ({ ...row })) : [];
//     },

//     validate: function(frm) {
//         // Check if any phone number in the child table has changed
//         let changed_phone = get_changed_phone_number(frm);
//         if (changed_phone && !frm.otp_verified) {
//             frappe.validated = false; // Prevent form submission
//             send_otp_and_show_dialog(frm, changed_phone.phone, changed_phone.is_primary_mobile_no);
//         }
//     }
// });


// function get_changed_phone_number(frm) {
//     // Compare current phone_nos with previous phone_nos
//     if (!frm.doc.phone_nos || !frm._previous_phone_nos) {
//         console.log("No phone_nos data or previous_phone_nos data found.");

//         return null;                
//     }

//     for (let i = 0; i < frm.doc.phone_nos.length; i++) {
//         let current_row = frm.doc.phone_nos[i];
//         let previous_row = frm._previous_phone_nos[i];

//         // If the row is new or the phone number has changed
//         if (!previous_row || current_row.phone !== previous_row.phone) {
//             return {
//                 phone: current_row.phone,
//                 is_primary_mobile_no: current_row.is_primary_mobile_no
//             }; // Return the changed phone number and is_primary_mobile_no status
//         }
//     }

//     console.log("No changes detected in phone numbers.");
//     return null; // No changes detected
// }

// function send_otp_and_show_dialog(frm, new_mobile_no, is_primary_mobile_no) {
//     // Call the server-side function to send OTP
//     frappe.call({
//         method: 'rental_management.rental_management.otp.phoneno_edit.otp_for_new_phoneno',
//         args: {
//             mobile_no: new_mobile_no,
//             action: 'send_otp'
//         },
//         callback: function(response) {
//             if (response.message.success) {
//                 frappe.show_alert(__('OTP sent successfully to ') + new_mobile_no);
//                 show_otp_dialog(frm, new_mobile_no, is_primary_mobile_no); // Show the OTP dialog after sending OTP
//             } else {
//                 frappe.msgprint(__('Failed to send OTP: ') + response.message.message);
//             }
//         }
//     });
// }

// function show_otp_dialog(frm, new_mobile_no, is_primary_mobile_no) {
//     let dialog = new frappe.ui.Dialog({
//         title: __('OTP Verification'),
//         fields: [
//             { label: __('OTP'), fieldname: 'otp', fieldtype: 'Data', reqd: 1 },
//             { label: __('OTP Expiry Timer'), fieldname: 'otp_timer', fieldtype: 'HTML', hidden: 1 },
//             { label: __('Verify OTP'), fieldname: 'otp_verified', fieldtype: 'Check', reqd: 1 },
//             { 
//                 label: __('Save'), 
//                 fieldname: 'save_details', 
//                 fieldtype: 'Button',  
//                 click: function() {
//                     let data = dialog.get_values();
//                     if (!data.otp_verified) {
//                         frappe.msgprint(__('Please verify the OTP before saving.'));
//                         return;
//                     }

//                     // Verify OTP
//                     frappe.call({
//                         method: 'rental_management.rental_management.otp.phoneno_edit.otp_verify_new_phoneno',
//                         args: {
//                             mobile_no: new_mobile_no,
//                             otp_value: data.otp,
//                             action: 'verify_otp'
//                         },
//                         callback: function(response) {
//                             if (response.message.success) {
//                                 frm.otp_verified = true; // Mark form as verified

//                                 if (is_primary_mobile_no) {
//                                     // Update the Customer's primary contact
//                                     frappe.call({
//                                         method: 'rental_management.rental_management.otp.phoneno_edit.update_customer_primary_contact',
//                                         args: {
//                                             contact_name: frm.doc.name,
//                                             new_mobile_no: new_mobile_no,
//                                             is_primary_mobile_no: is_primary_mobile_no 
//                                         },
//                                         callback: function(response) {
//                                             if (response.message.success) {
//                                                 frappe.msgprint(__('Customer primary contact updated successfully.'));
//                                                 dialog.hide();
//                                                 frm.save(); // Proceed with saving
//                                             } else {
//                                                 frappe.msgprint(__('Failed to update customer primary contact: ') + response.message.message);
//                                             }
//                                         }
//                                     });
//                                 } else {
//                                     // If is_primary_mobile_no is not present, make another frappe.call
//                                     frappe.call({
//                                         method: 'rental_management.rental_management.otp.phoneno_edit.update_customer_alternate_contact',
//                                         args: {
//                                             contact_name: frm.doc.name,
//                                             new_mobile_no: new_mobile_no,
//                                             is_primary_mobile_no: is_primary_mobile_no
//                                         },
//                                         callback: function(response) {
//                                             if (response.message.success) {
//                                                 frappe.msgprint(__('Non-primary mobile number handled successfully.'));
//                                                 dialog.hide();
//                                                 frm.save(); // Proceed with saving
//                                             } else {
//                                                 frappe.msgprint(__('Failed to handle non-primary mobile number: ') + response.message.message);
//                                             }
//                                         }
//                                     });
//                                 }
//                             } else {
//                                 frappe.msgprint(__('OTP Verification Failed: ') + response.message.message);
//                             }
//                         }
//                     });
//                 }
//             }
//         ]
//     });
    
//     dialog.show();
// }


// frappe.ui.form.on('Contact', {
//     setup: function(frm) {
//         // Store the initial state of the phone_nos child table
//         frm._previous_phone_nos = frm.doc.phone_nos ? frm.doc.phone_nos.map(row => ({ ...row })) : [];
//     },

//     validate: function(frm) {
//         // Check if any phone number in the child table has changed
//         let changed_phone = get_changed_phone_number(frm);
//         if (changed_phone) {
//             frappe.validated = false; // Prevent form submission
//             send_otp_and_show_dialog(frm, changed_phone.phone);
//         }
//     }
// });

// function get_changed_phone_number(frm) {
//     // Compare current phone_nos with previous phone_nos
//     if (!frm.doc.phone_nos || !frm._previous_phone_nos) {
//         console.log("No phone_nos data or previous_phone_nos data found.");
//         return null;                
//     }

//     for (let i = 0; i < frm.doc.phone_nos.length; i++) {
//         let current_row = frm.doc.phone_nos[i];
//         let previous_row = frm._previous_phone_nos[i];

//         // If the row is new or the phone number has changed
//         if (!previous_row || current_row.phone !== previous_row.phone) {
//             return {
//                 phone: current_row.phone
//             }; // Return the changed phone number
//         }
//     }

//     console.log("No changes detected in phone numbers.");
//     return null; // No changes detected
// }

// function send_otp_and_show_dialog(frm, new_mobile_no) {
//     // Call the server-side function to send OTP
//     frappe.call({
//         method: 'rental_management.rental_management.otp.phoneno_edit.otp_for_new_phoneno',
//         args: {
//             mobile_no: new_mobile_no,
//             action: 'send_otp'
//         },
//         callback: function(response) {
//             if (response.message.success) {
//                 frappe.show_alert(__('OTP sent successfully to ') + new_mobile_no);
//                 show_otp_dialog(frm, new_mobile_no); // Show the OTP dialog after sending OTP
//             } else {
//                 frappe.msgprint(__('Failed to send OTP: ') + response.message.message);
//             }
//         }
//     });
// }

// function show_otp_dialog(frm, new_mobile_no) {
//     let dialog = new frappe.ui.Dialog({
//         title: __('OTP Verification'),
//         fields: [
//             { label: __('OTP'), fieldname: 'otp', fieldtype: 'Data', reqd: 1 },
//             { label: __('OTP Expiry Timer'), fieldname: 'otp_timer', fieldtype: 'HTML', hidden: 1 },
//             { label: __('Verify OTP'), fieldname: 'otp_verified', fieldtype: 'Check', reqd: 1 },
//             { 
//                 label: __('Save'), 
//                 fieldname: 'save_details', 
//                 fieldtype: 'Button',  
//                 click: function() {
//                     let data = dialog.get_values();
//                     if (!data.otp_verified) {
//                         frappe.msgprint(__('Please verify the OTP before saving.'));
//                         return;
//                     }

//                     // Verify OTP
//                     frappe.call({
//                         method: 'rental_management.rental_management.otp.phoneno_edit.otp_verify_new_phoneno',
//                         args: {
//                             mobile_no: new_mobile_no,
//                             otp_value: data.otp,
//                             action: 'verify_otp'
//                         },
//                         callback: function(response) {
//                             if (response.message.success) {
//                                 frm.otp_verified = true; // Mark form as verified

//                                 // Call the combined function to update the contact
//                                 frappe.call({
//                                     method: 'rental_management.rental_management.otp.phoneno_edit.update_customer_contact',
//                                     args: {
//                                         contact_name: frm.doc.name,
//                                         new_mobile_no: new_mobile_no
//                                     },
//                                     callback: function(response) {
//                                         if (response.message && response.message.success) {
//                                             frappe.msgprint(__('Customer contact updated successfully.'));
//                                             dialog.hide();
//                                             frm.save(); // Proceed with saving
//                                             frm.reload_doc();
//                                         } else {
//                                             frappe.msgprint(__('Failed to update customer contact: ') + response.message.message);
//                                         }
//                                     }
//                                 });
//                             } else {
//                                 frappe.msgprint(__('OTP Verification Failed: ') + response.message.message);
//                             }
//                         }
//                     });
//                 }
//             }
//         ]
//     });
    
//     dialog.show();
// }
///////////////////////////////////////////////////////////



frappe.ui.form.on('Contact', {
    setup: function(frm) {
        // Reset the OTP verification flag when a new form is loaded
        frm.otp_verified = false;

        // Store the initial state of the phone_nos child table
        frm._previous_phone_nos = frm.doc.phone_nos ? frm.doc.phone_nos.map(row => ({ ...row })) : [];
    },

    validate: function(frm) {
        // Check if any phone number in the child table has changed
        let changed_phone = get_changed_phone_number(frm);
        if (changed_phone && !frm.otp_verified) {
            frappe.validated = false; // Prevent form submission
            // frappe.msgprint(__('Please verify the OTP before saving the form.')); // Notify the user
            send_otp_and_show_dialog(frm, changed_phone.phone);
            return false; // Explicitly stop further execution
        }
    }
});

function get_changed_phone_number(frm) {
    // Compare current phone_nos with previous phone_nos
    if (!frm.doc.phone_nos || !frm._previous_phone_nos) {
        console.log("No phone_nos data or previous_phone_nos data found.");
        return null;                
    }

    for (let i = 0; i < frm.doc.phone_nos.length; i++) {
        let current_row = frm.doc.phone_nos[i];
        let previous_row = frm._previous_phone_nos[i];

        // If the row is new or the phone number has changed
        if (!previous_row || current_row.phone !== previous_row.phone) {
            return {
                phone: current_row.phone,
                is_primary_contact: current_row.is_primary_contact // Include primary contact status
            }; // Return the changed phone number and primary contact status
        }
    }

    console.log("No changes detected in phone numbers.");
    return null; // No changes detected
}

function send_otp_and_show_dialog(frm, new_mobile_no) {
    // Call the server-side function to send OTP
    frappe.call({
        method: 'rental_management.rental_management.otp.phoneno_edit.otp_for_new_phoneno',
        args: {
            mobile_no: new_mobile_no,
            action: 'send_otp'
        },
        callback: function(response) {
            if (response.message.success) {
                frappe.show_alert(__('OTP sent successfully to ') + new_mobile_no);
                show_otp_dialog(frm, new_mobile_no); // Show the OTP dialog after sending OTP
            } else {
                frappe.msgprint(__('Failed to send OTP: ') + response.message.message);
            }
        }
    });
}

function show_otp_dialog(frm, new_mobile_no) {
    let dialog = new frappe.ui.Dialog({
        title: __('OTP Verification'),
        fields: [
            { label: __('OTP'), fieldname: 'otp', fieldtype: 'Data', reqd: 1 },
            { label: __('OTP Expiry Timer'), fieldname: 'otp_timer', fieldtype: 'HTML', hidden: 1 },
            { label: __('Verify OTP'), fieldname: 'otp_verified', fieldtype: 'Check', reqd: 1 },
            { 
                label: __('Save'), 
                fieldname: 'save_details', 
                fieldtype: 'Button',  
                click: function() {
                    let data = dialog.get_values();
                    if (!data.otp_verified) {
                        frappe.msgprint(__('Please verify the otp before saving.'));
                        return;
                    }

                    // Verify OTP
                    frappe.call({
                        method: 'rental_management.rental_management.otp.phoneno_edit.otp_verify_new_phoneno',
                        args: {
                            mobile_no: new_mobile_no,
                            otp_value: data.otp,
                            action: 'verify_otp'
                        },
                        callback: function(response) {
                            if (response.message.success) {
                                frm.otp_verified = true; // Mark form as verified

                                // Update the contact with the new mobile number
                                frappe.call({
                                    method: 'rental_management.rental_management.otp.phoneno_edit.update_customer_contact',
                                    args: {
                                        contact_name: frm.doc.name,
                                        new_mobile_no: new_mobile_no,
                                        // is_primary_contact: frm.doc.is_primary_contact // Pass primary contact status
                                    },
                                    callback: function(response) {
                                        if (response.message && response.message.success) {
                                            frappe.msgprint(__('Customer contact updated successfully.'));
                                            dialog.hide();

                                            // Save the form after updating the contact
                                            frm.save().then(() => {
                                                frm.reload_doc(); // Reload the document after saving
                                            });
                                        } else {
                                            frappe.msgprint(__('Failed to update customer contact: ') + response.message.message);
                                        }
                                    }
                                });
                            } else {
                                frappe.msgprint(__('OTP Verification Failed: ') + response.message.message);
                            }
                        }
                    });
                }
            }
        ]
    });
    
    dialog.show();
}







