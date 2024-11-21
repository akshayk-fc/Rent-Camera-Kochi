

// frappe.listview_settings['Customer'] = {
//     onload: function(listview) {
//         listview.page.add_inner_button(__('Customer Verification'), function() {
//             // Create a new dialog box
//             let dialog = new frappe.ui.Dialog({
//                 title: __('Send OTP to Customer'),
//                 fields: [
//                     {
//                         label: __('Customer Name'),
//                         fieldname: 'customer_name',
//                         fieldtype: 'Data',
//                         reqd: 1,
//                         description: 'Enter the customer name'
//                     },
//                     {
//                         label: __('Mobile Number'),
//                         fieldname: 'mobile_no',
//                         fieldtype: 'Data',
//                         reqd: 1,
//                         description: 'Enter the mobile number to send the OTP'
//                     },
//                     {
//                         label: __('OTP'),
//                         fieldname: 'otp',
//                         fieldtype: 'Data',
//                         hidden: 1, // Initially hidden
//                     },
//                     {
//                         label: __('Verify OTP'),
//                         fieldname: 'otp_verified',
//                         fieldtype: 'Check',
//                         hidden: 1 // Initially hidden
//                     },
//                     {
//                         label: __('Save'),
//                         fieldname: 'save_details',
//                         fieldtype: 'Button',
//                         hidden: 1, // Initially hidden
//                         click: function() {
//                             const customer_name = dialog.get_value('customer_name');
//                             const mobile_no = dialog.get_value('mobile_no');
//                             const entered_otp = dialog.get_value('otp');

//                             // Check if the OTP verified checkbox is checked
//                             if (!dialog.get_value('otp_verified')) {
//                                 frappe.msgprint(__('Please tick the Verify OTP checkbox to save your details.'));
//                                 return; // Exit if not verified
//                             }

//                             // Call method to verify OTP before saving customer details
//                             frappe.call({
//                                 method: "rental_management.rental_management.otp.customer_otp.verify_otp_details",
//                                 args: {
//                                     phone: mobile_no,
//                                     otp_value: entered_otp,
//                                     time: frappe.datetime.now_datetime()
//                                 },
//                                 callback: function(response) {
//                                     if (response.message.valid) {
//                                         // If OTP is valid, save customer details
//                                         frappe.call({
//                                             method: "rental_management.rental_management.otp.customer_otp.save_customer_details",  // Python method path
//                                             args: {
//                                                 customer_name: customer_name,
//                                                 mobile_no: mobile_no
//                                             },
//                                             callback: function(response) {
//                                                 if (response.message.success) {
//                                                     frappe.msgprint(__('Details saved successfully.'));
//                                                     dialog.hide(); // Close the dialog after saving
//                                                 } else {
//                                                     frappe.msgprint(__('Error: ' + response.message.message));
//                                                 }
//                                             }
//                                         });
//                                     } else {
//                                         frappe.msgprint(__('Invalid OTP. Please try again.'));
//                                     }
//                                 }
//                             });
//                         }
//                     }
//                 ],
//                 primary_action_label: __('Send OTP'),
//                 primary_action: function(data) {
//                     if (!data.customer_name || !data.mobile_no) {
//                         frappe.msgprint(__('Please enter both Customer Name and Mobile Number.'));
//                         return;
//                     }

//                     // Trigger the OTP sending method
//                     frappe.call({
//                         method: "rental_management.rental_management.otp.customer_otp.send_otp_and_save", // Python method path
//                         args: {
//                             mobile_no: data.mobile_no
//                         },
//                         callback: function(r) {
//                             if (r.message.success) {
//                                 frappe.msgprint(__('OTP has been sent to ' + data.mobile_no));

//                                 // Show OTP input field, Verify OTP checkbox, and Save button
//                                 dialog.set_df_property('otp', 'hidden', 0); 
//                                 dialog.set_df_property('otp_verified', 'hidden', 0); 
//                                 dialog.set_df_property('save_details', 'hidden', 0); 

//                                 dialog.refresh_fields();
//                             } else {
//                                 frappe.msgprint(__('Error: ' + r.message.message));
//                             }
//                         }
//                     });
//                 }
//             });

//             // Show the dialog
//             dialog.show();
//         });
//     }
// };


// frappe.listview_settings['Customer'] = {
//     onload: function(listview) {
//         listview.page.add_inner_button(__('Customer Verification'), function() {
//             // Create a dialog
//             let dialog = new frappe.ui.Dialog({
//                 title: __('Send OTP to Customer'),
//                 fields: [
//                     { label: __('Customer Name'), fieldname: 'customer_name', fieldtype: 'Data', reqd: 1 },
//                     { label: __('Mobile Number'), fieldname: 'mobile_no', fieldtype: 'Data', reqd: 1 },
//                     { label: __('OTP'), fieldname: 'otp', fieldtype: 'Data', hidden: 1 },
//                     { label: __('Verify OTP'), fieldname: 'otp_verified', fieldtype: 'Check', hidden: 1 },
//                     { label: __('Save'), fieldname: 'save_details', fieldtype: 'Button', hidden: 1, click: function() {
//                         let data = dialog.get_values();
//                         if (!data.otp_verified) {
//                             frappe.msgprint(__('Please verify the OTP before saving.'));
//                             return;
//                         }
//                         frappe.call({
//                             method: "rental_management.rental_management.otp.customer_otp.handle_otp_and_customer",
//                             args: {
//                                 mobile_no: data.mobile_no,
//                                 customer_name: data.customer_name,
//                                 otp_value: data.otp,
//                                 action: "save_customer"
//                             },
//                             callback: function(r) {
//                                 if (r.message.success) {
//                                     frappe.msgprint(r.message.message);
//                                     dialog.hide();
//                                 } else {
//                                     frappe.msgprint(r.message.message);
//                                 }
//                             }
//                         });
//                     }}
//                 ],
//                 primary_action_label: __('Send OTP'),
//                 primary_action: function(data) {
//                     if (!data.customer_name || !data.mobile_no) {
//                         frappe.msgprint(__('Please enter both Customer Name and Mobile Number.'));
//                         return;
//                     }
//                     frappe.call({
//                         method: "rental_management.rental_management.otp.customer_otp.handle_otp_and_customer",
//                         args: { mobile_no: data.mobile_no, action: "send_otp" },
//                         callback: function(r) {
//                             if (r.message.success) {
//                                 frappe.msgprint(r.message.message);
//                                 dialog.set_df_property('otp', 'hidden', 0);
//                                 dialog.set_df_property('otp_verified', 'hidden', 0);
//                                 dialog.set_df_property('save_details', 'hidden', 0);
//                                 dialog.refresh();
//                             } else {
//                                 frappe.msgprint(r.message.message);
//                             }
//                         }
//                     });
//                 }
//             });

//             // Show dialog
//             dialog.show();
//         });
//     }
// };


frappe.listview_settings['Customer'] = {
    onload: function(listview) {
        listview.page.add_inner_button(__('Customer Verification'), function() {
            let dialog = new frappe.ui.Dialog({
                title: __('Send OTP to Customer'),
                fields: [
                    { label: __('Customer Name'), fieldname: 'customer_name', fieldtype: 'Data', reqd: 1 },
                    { label: __('Mobile Number'), fieldname: 'mobile_no', fieldtype: 'Data', reqd: 1 },
                    { label: __('OTP'), fieldname: 'otp', fieldtype: 'Data', hidden: 1 },
                    { label: __('Verify OTP'), fieldname: 'otp_verified', fieldtype: 'Check', hidden: 1 },   
                    {
                        fieldtype: 'HTML',
                        fieldname: 'confirmation_message',
                        options: '<p>I hereby confirm that all the information provided is accurate and has been successfully verified.</p>',
                        hidden: 1
                    },
                    { 
                        label: __('Save'), 
                        fieldname: 'save_details', 
                        fieldtype: 'Button', 
                        hidden: 1, 
                        click: function() {
                            // Disable the Save button and hide it
                            dialog.set_df_property('save_details', 'hidden', 1);
                            dialog.set_df_property('save_details', 'disabled', 1);
                        
                            let data = dialog.get_values();
                            if (!data.otp_verified) {
                                frappe.msgprint(__('Please verify the OTP before saving.'));
                                // Re-enable and show the Save button after 3 seconds
                                setTimeout(() => {
                                    dialog.set_df_property('save_details', 'hidden', 0);
                                    dialog.set_df_property('save_details', 'disabled', 0);
                                }, 3000);
                                return;
                            }
                        
                            frappe.call({
                                method: "rental_management.rental_management.otp.customer_otp.handle_otp_and_customer",
                                args: {
                                    mobile_no: data.mobile_no,
                                    customer_name: data.customer_name,
                                    otp_value: data.otp,  
                                    action: "save_customer"
                                },
                                callback: function(r) {
                                    if (r.message.success) {
                                        frappe.msgprint(r.message.message);
                                        dialog.hide(); // Hide the dialog on successful save
                                    } else {
                                        frappe.msgprint(r.message.message);
                                        // Re-enable and show the Save button after 3 seconds
                                        setTimeout(() => {
                                            dialog.set_df_property('save_details', 'hidden', 0);
                                            dialog.set_df_property('save_details', 'disabled', 0);
                                        }, 3000);
                                    }
                                }
                            });
                        }
                    }
                        
                ],
                primary_action_label: __('Send OTP'),
                primary_action: function(data) {
                    if (!data.customer_name || !data.mobile_no) {
                        frappe.msgprint(__('Please enter both Customer Name and Mobile Number.'));
                        return;
                    }
                    frappe.call({
                        method: "rental_management.rental_management.otp.customer_otp.handle_otp_and_customer",
                        args: { 
                            mobile_no: data.mobile_no, 
                            action: "send_otp" 
                        },
                        callback: function(r) {
                            if (r.message.success) {
                                frappe.msgprint(r.message.message);
                                
                                // Show OTP input fields
                                dialog.set_df_property('otp', 'hidden', 0);
                                dialog.set_df_property('otp_verified', 'hidden', 0);
                                dialog.set_df_property('save_details', 'hidden', 0, 'disabled', 1);
                                
                                dialog.refresh();
                            } else {
                                frappe.msgprint(r.message.message);
                            }
                        }
                    });
                }
            });

            // Show dialog
            dialog.show();
        });
    }
};

