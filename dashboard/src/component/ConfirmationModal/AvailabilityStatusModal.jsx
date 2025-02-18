import React, { useState, useEffect } from "react";
import { extendBookingAvailability } from "../../services/api";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import { renderTimeViewClock } from "@mui/x-date-pickers/timeViewRenderers";
import dayjs from "dayjs";

const AvailabilityStatusModal = ({
  isOpen,
  onClose,
  bookingId,
  actualToDate,
  addToast,
  onRedirectToCameraList,
  toDate,
  setToDate,
}) => {

  
  const getCSRFToken = () => {
    return window.csrf_token;
  };

  const handleExtendBooking = async () => {
    if (!toDate) {
      addToast("Please select a 'To Date'", "error");
      return;
    }

    if (new Date(toDate) < new Date(actualToDate)) {
      addToast("'To Date' cannot be earlier than 'From Date'", "error");
      return;
    }

    try {
      const csrfToken = getCSRFToken();
      const response = await extendBookingAvailability(
        bookingId,
        toDate,
        csrfToken
      );
      if (response.unavailable_items.length > 0) {
        addToast(
          `The Item ${response.unavailable_items.join(", ")} already rented by another customer`,
          "error"
        );
      } else {
        addToast("All items are available for the selected period.", "success");
        onRedirectToCameraList();
        onClose();
      }
    } catch (error) {
      console.error("Error checking availability:", error);
    }
  };

  const formattedDate = actualToDate
  ? dayjs(actualToDate).format("MM/DD/YYYY hh:mm A")
  : "";

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-800 bg-opacity-50 z-50 flex justify-center items-center px-4">
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
          <h2 className="text-lg font-bold mb-4">Extend Booking</h2>
          <div className="mb-4">
            <label className="block text-sm font-medium">From Date</label>
            <input
              type="text"
              value={formattedDate}
              disabled
              className="w-full px-2 py-2 text-gray-600 bg-gray-200 rounded-lg border border-gray-300"
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium">To Date</label>
            <DateTimePicker
              value={toDate}
              onChange={setToDate}
              className="w-full px-2 py-2 text-gray-600 bg-gray-200 rounded-lg border border-gray-300"
              placeholderText="MM-DD-YY"
              // className="w-full px-2 py-2 text-gray-300 bg-[#4B5150] rounded-lg border border-gray-700 placeholder-gray-400"
              viewRenderers={{
                hours: renderTimeViewClock,
                minutes: renderTimeViewClock,
                seconds: renderTimeViewClock,
              }}
              slotProps={{
                textField: {
                  className: "bg-[#4B5150] border-none",
                  InputProps: {
                    style: {
                      height: "40px",
                      fontSize: "13px",
                      color: "#757575",
                    },
                  },
                },
              }}
            />
          </div>
          <div className="flex justify-end space-x-4">
            <button
              className="bg-gray-600 text-white text-sm font-bold px-4 py-2 rounded-lg"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              className="bg-yellow-400 text-black text-sm font-bold px-4 py-2 rounded-lg"
              onClick={handleExtendBooking}
            >
              Check Availability
            </button>
          </div>
        </div>
      </LocalizationProvider>
    </div>
  );
};

export default AvailabilityStatusModal;
