frappe.listview_settings['Customer'] = {
    onload: function(listview) {
        listview.page.add_inner_button(__('Customer Verification'), function() {
            let otpTimerInterval; // Declare a variable to hold the timer interval
            
            function startOTPTimer(timerField) {
                let secondsLeft = 60;
                timerField.$wrapper.html(`<span style="color: black;">OTP expires in ${secondsLeft} seconds</span>`);

                otpTimerInterval = setInterval(() => {
                    if (secondsLeft <= 0) {
                        clearInterval(otpTimerInterval);
                        timerField.$wrapper.html('<span style="color: red;">OTP Expired</span>');
                    } else {
                        timerField.$wrapper.html(`<span style="color: black;">OTP expires in ${secondsLeft--} seconds</span>`);
                    }
                }, 1000);
            }

            let dialog = new frappe.ui.Dialog({
                title: __('Send OTP to Customer'),
                fields: [
                    { label: __('Customer Name'), fieldname: 'customer_name', fieldtype: 'Data', reqd: 1 },
                    { label: __('Mobile Number'), fieldname: 'mobile_no', fieldtype: 'Data', reqd: 1 },
                    { label: __('OTP'), fieldname: 'otp', fieldtype: 'Data', hidden: 1 },
                    {
                        label: __('OTP Expiry Timer'),
                        fieldname: 'otp_timer',
                        fieldtype: 'HTML',
                        hidden: 1,
                    },
                    { label: __('Verify OTP'), fieldname: 'otp_verified', fieldtype: 'Check', hidden: 1 },
                    { 
                        label: __('Save'), 
                        fieldname: 'save_details', 
                        fieldtype: 'Button', 
                        hidden: 1, 
                        click: function() {
                            dialog.set_df_property('save_details', 'hidden', 1);
                            dialog.set_df_property('save_details', 'disabled', 1);

                            let data = dialog.get_values();
                            if (!data.otp_verified) {
                                frappe.msgprint(__('Please verify the OTP before saving.'));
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
                                        dialog.hide();
                                    } else {
                                        frappe.msgprint(r.message.message);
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

                                // Show OTP and Timer fields
                                dialog.set_df_property('otp', 'hidden', 0);
                                dialog.set_df_property('otp_timer', 'hidden', 0);
                                dialog.set_df_property('otp_verified', 'hidden', 0);
                                dialog.set_df_property('save_details', 'hidden', 0);
                                dialog.set_df_property('save_details', 'disabled', 1);

                                // Start OTP Timer
                                let timerField = dialog.get_field('otp_timer');
                                clearInterval(otpTimerInterval); // Clear any existing timer
                                startOTPTimer(timerField); // Start a new timer

                                // Change the primary action to "Resend OTP"
                                dialog.set_primary_action(__('Resend OTP'), function() {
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
                                                clearInterval(otpTimerInterval); // Clear the previous timer
                                                startOTPTimer(timerField); // Restart the timer
                                            } else {
                                                frappe.msgprint(r.message.message);
                                            }
                                        }
                                    });
                                });

                                dialog.refresh(); 
                            } else {
                                frappe.msgprint(r.message.message);
                            }
                        }
                    });
                }
            });

            dialog.show();
        });
    }
};
