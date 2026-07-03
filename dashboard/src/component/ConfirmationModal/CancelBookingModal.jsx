import React, { useState, useEffect } from "react";
import { cancelBookingEntries, generateWhatsappOtp, verifyWhatsappOtp } from "../../services/api";

const CancelBookingModal = ({
  isOpen,
  onClose,
  title,
  loadingReservedData,
  reservedData,
  addToast,
  fetchData,
  onRedirectToCameraList,
  bookingModal
}) => {
  const [selectedRows, setSelectedRows] = useState([]);
  const [showOtpInput, setShowOtpInput] = useState(false);
  const [otpValue, setOtpValue] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [timer, setTimer] = useState(60);

  useEffect(() => {
    let interval;
    if (showOtpInput && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [showOtpInput, timer]);

  const getCSRFToken = () => {
    return window.csrf_token;
  };

  const handleSelectAll = (event) => {
    if (event.target.checked) {
      setSelectedRows(reservedData.map((event) => event.booking_entry));
    } else {
      setSelectedRows([]);
    }
  };

  const handleRowSelect = (event, bookingEntry) => {
    if (event.target.checked) {
      setSelectedRows((prev) => [...prev, bookingEntry]);
    } else {
      setSelectedRows((prev) => prev.filter((entry) => entry !== bookingEntry));
    }
  };

  const handleGenerateOtp = async () => {
    try {
      setIsProcessing(true);
      const csrfToken = getCSRFToken();
      await generateWhatsappOtp(selectedRows, csrfToken, "cancel_booking");
      addToast("OTP sent to your registered WhatsApp number.", "success");
      setTimer(60);
      setShowOtpInput(true);
    } catch (error) {
      addToast(error.message || "Error generating OTP.", "error");
    } finally {
      setIsProcessing(false);
    }
  };

const handleVerifyOtp = async () => {

  // Validation 1
  if (!otpValue.trim()) {
    addToast("Please enter OTP.", "error");
    return;
  }

  // Validation 2
  if (!/^\d+$/.test(otpValue)) {
    addToast("OTP must contain only numbers.", "error");
    return;
  }

  // Validation 3
  if (otpValue.length !== 4) {
    addToast("OTP must be exactly 4 digits.", "error");
    return;
  }

  try {

    setIsProcessing(true);
    const csrfToken = getCSRFToken();
    const firstSelectedEntry = reservedData.find(
      (entry) => entry.booking_entry === selectedRows[0]
    );
    const phone = firstSelectedEntry?.custom_mobile_number;

    if (!phone) {
      throw new Error("Could not find mobile number for selected booking.");
    }

    await verifyWhatsappOtp(phone, otpValue, csrfToken);

    addToast("OTP verified successfully.", "success");

    setShowOtpInput(false);

    // Directly call existing cancellation
    await handleFinalCancelBooking();

  } catch (error) {

    addToast(error.message || "Invalid or expired OTP.", "error");

  } finally {

    setIsProcessing(false);

  }

};

  const handleFinalCancelBooking = async () => {
    try {
      setIsProcessing(true);
      const csrfToken = getCSRFToken();
      const message = await cancelBookingEntries(selectedRows, csrfToken);

      const isBookingWithPayment = selectedRows.some((bookingEntry) =>
        reservedData.find((entry) => entry.booking_entry === bookingEntry)?.payment_entry
      );
      
      const alertMessage = isBookingWithPayment
        ? "Successfully cancelled booking entry and unlinked the payment entry"
        : "Successfully cancelled booking entry";

        addToast(alertMessage, "success");
        setShowOtpInput(false);
        setOtpValue("");
        setSelectedRows([]);
        
        await fetchData();
    } catch (error) {
      addToast(error.message || "Error canceling booking entries.", "error");
    } finally {
      setIsProcessing(false);
      onClose();
    }
  };

  function formatDate(currentDate) {
    const date = new Date(currentDate);

    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();

    let hours = date.getHours();
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const seconds = String(date.getSeconds()).padStart(2, "0");

    const amOrPm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12 || 12; // Convert to 12-hour format and handle midnight

    return `${day}-${month}-${year} ${hours}:${minutes}:${seconds} ${amOrPm}`;
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
      <div className="bg-white w-11/12 max-w-3xl rounded-lg shadow-lg overflow-hidden">
        {/* Modal Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b">
          <h2 className="text-lg font-semibold mb-4">{title}</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            ✖
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6">
          {loadingReservedData ? (
            <div className="text-center">
              <p className="text-gray-600">Loading...</p>
            </div>
          ) : reservedData.length > 0 ? (
            <table className="min-w-full border-collapse border border-gray-200">
              <thead>
                <tr>
                  <th className="border border-gray-300 px-4 py-2 text-center">
                    <input
                      type="checkbox"
                      className="form-checkbox accent-[#F5C725]"
                      onChange={handleSelectAll}
                      checked={
                        selectedRows.length === reservedData.length &&
                        reservedData.length > 0
                      }
                    />
                  </th>
                  <th className="border border-gray-300 px-4 py-2 text-left">
                    Booking Entry
                  </th>
                  <th className="border border-gray-300 px-4 py-2 text-left">
                    Customer
                  </th>
                  <th className="border border-gray-300 px-4 py-2 text-left">
                    Mobile No.
                  </th>
                  <th className="border border-gray-300 px-4 py-2 text-left">
                    From Date
                  </th>
                  <th className="border border-gray-300 px-4 py-2 text-left">
                    To Date
                  </th>
                </tr>
              </thead>
              <tbody>
                {[...new Map(reservedData.map(entry => [entry.booking_entry, entry])).values()].map((entry) => {
                  // Format the date fields
                  const formattedRentalFromDate = formatDate(
                    entry.rental_from_date
                  );
                  const formattedActualToDate = formatDate(
                    entry.actual_to_date
                  );

                  return (
                    <tr key={entry.booking_entry} className="hover:bg-gray-100">
                      <td className="border border-gray-300 px-4 py-2 text-center">
                        <input
                          type="checkbox"
                          className="form-checkbox accent-[#F5C725]"
                          checked={selectedRows.includes(entry.booking_entry)}
                          onChange={(e) =>
                            handleRowSelect(e, entry.booking_entry)
                          }
                        />
                      </td>
                      <td className="border border-gray-300 px-4 py-2">
                        {entry.booking_entry}
                      </td>
                      <td className="border border-gray-300 px-4 py-2">
                        {entry.customer}
                      </td>
                      <td className="border border-gray-300 px-4 py-2">
                        {entry.custom_mobile_number || "Not available"}
                      </td>
                      <td className="border border-gray-300 px-4 py-2">
                        {formattedRentalFromDate}
                      </td>
                      <td className="border border-gray-300 px-4 py-2">
                        {formattedActualToDate}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <p className="text-gray-600 text-center">
              No reserved entries found.
            </p>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex justify-end px-6 py-4 border-t items-center">
          <button
            onClick={() => {
              setShowOtpInput(false);
              setOtpValue("");
              onClose();
            }}
            className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400 mr-2"
          >
            Close
          </button>
          <button
            className="bg-[#F5C725] text-white px-4 py-2 rounded-md hover:bg-[#F5C725] disabled:opacity-50"
            disabled={selectedRows.length === 0 || isProcessing}
            onClick={handleGenerateOtp}
          >
            {isProcessing ? "Processing..." : "Cancel Booking"}
          </button>
        </div>
      </div>

      {/* TEMPORARY UI TEST: Separate OTP Modal overlay */}
      {showOtpInput && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-60 z-[60]">
          <div className="bg-white w-96 rounded-lg shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b">
              <h2 className="text-lg font-semibold">Enter OTP</h2>
            </div>
            <div className="p-6">
              <p className="text-sm text-gray-600 mb-4">Please enter the 4-digit OTP sent to your WhatsApp.</p>
             <input
  type="text"
  placeholder="Enter OTP"
  value={otpValue}
  maxLength={4}
  autoFocus
  onChange={(e) => {
    const value = e.target.value.replace(/\D/g, "");

    if (value.length <= 4) {
      setOtpValue(value);
    }
  }}
  className="w-full border border-gray-300 px-3 py-2 rounded-md outline-none focus:border-[#F5C725]"
/>
              <div className="mt-4 flex justify-between items-center text-sm">
                <span className="text-gray-500">
                  {timer > 0 ? `Resend OTP in 00:${timer.toString().padStart(2, "0")}` : ""}
                </span>
                <button
                  className="text-[#F5C725] font-semibold hover:underline disabled:opacity-50 disabled:no-underline disabled:cursor-not-allowed"
                  disabled={timer > 0 || isProcessing}
                  onClick={handleGenerateOtp}
                >
                  Resend OTP
                </button>
              </div>
            </div>
            <div className="flex justify-end px-6 py-4 border-t bg-gray-50">
              <button
                onClick={() => {
                  setShowOtpInput(false);
                  setOtpValue("");
                }}
                className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400 mr-2"
              >
                Cancel
              </button>
              <button
                className="bg-[#F5C725] text-white px-4 py-2 rounded-md hover:bg-[#e0b620] disabled:opacity-50"
                disabled={
                  otpValue.length !== 4 ||
                  isProcessing
              }
                onClick={handleVerifyOtp}
              >
                Verify
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default CancelBookingModal;
