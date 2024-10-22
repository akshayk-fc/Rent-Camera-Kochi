// frappe.ui.form.on('Customer', {
//     custom_send_otp: function(frm) {
//         let mobile_no = frm.doc.mobile_no;
 
 
//         if (!mobile_no) {
//             frappe.msgprint(__("Please enter a valid phone number before sending the OTP."));
//             return;
//         }
 
 
//         // Trigger the OTP sending method
//         frappe.call({
//             method: "rental_management.rental_management.otp.customer_otp.send_otp_and_save", // The Python method path
//             args: {
//                 mobile_no: mobile_no
//             },
//             callback: function(r) {
//                 if (r.message.success) {
//                     frappe.msgprint(__("OTP has been sent to " + mobile_no));
//                     frm.set_df_property('custom_verify_otp', 'hidden', 0); // Show the OTP input field
//                     frm.set_df_property('custom_verify_otp', 'reqd', 1);   // Make it mandatory
//                     frm.set_value('custom_verify_otp', ''); // Ensure it's empty
//                     frm.refresh_field('custom_verify_otp');
//                 } else {
//                     frappe.msgprint(__("Error: " + r.message.message));
//                 }
//             }
//         });
//     },
//     before_save: function(frm) {
//         // Check if custom_otp checkbox is checked
//         if (!frm.doc.custom_otp) {
//             frappe.msgprint(__("Please verify the OTP by checking the box."));
//             frappe.validated = false; // Prevent saving
//             return;
//         }
 
 
//         // Validate that custom_verify_otp is a 4-digit number
//         let otp_value = frm.doc.custom_verify_otp;
//         if (otp_value && !/^\d{4}$/.test(otp_value)) {
//             frappe.msgprint(__("Please enter a valid 4-digit OTP."));
//             frappe.validated = false; // Prevent saving
//             return;
//         }
 
 
//         // Validate OTP, phone number, and time against the OTP Verification doctype
//         frappe.call({
//             method: "rental_management.rental_management.customer_otp.verify_otp_details", // The Python method path
//             args: {
//                 phone: frm.doc.mobile_no,
//                 otp_value: otp_value,
//                 time: frappe.datetime.now_datetime() // Get the current time to match with the record
//             },
//             async: false, // Ensure the form waits for the OTP validation result
//             callback: function(r) {
//                 if (r.message.valid) {
//                     // OTP is valid, show success message and enable 
//                                    // OTP is valid, show success message and enable custom_otp checkbox
//                    frm.set_value('custom_otp', 1); // Automatically check the custom_otp checkbox
//                    frappe.msgprint(__("OTP verified successfully. Please save your details."));
//                    frm.refresh_field('custom_otp');
//                } else {
//                    frappe.msgprint(__("Please enter a valid OTP."));
//                    frappe.validated = false; // Prevent saving
//                }
//            }
//        });
//    },


//    refresh: function(frm) {
//        // Initially hide the custom_verify_otp field when the form is loaded
//        frm.set_df_property('custom_verify_otp', 'hidden', 1);
//        frm.set_df_property('custom_otp', 'reqd', 1); // Make the checkbox 
//        frm.set_df_property('custom_otp', 'reqd', 1); // Make the checkbox mandatory
//     },
 
 
//     custom_otp: function(frm) {
//         // Show a message when the custom_otp checkbox is clicked
//         if (frm.doc.custom_otp) {
//             frappe.msgprint(__("OTP verified successfully."));
//         }
//     }
//  });
 
 
 
 
 
 