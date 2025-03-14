import React, { useState } from "react";
import { UserIcon, CalendarIcon } from "@heroicons/react/24/outline";
import ReturnOrderPopup from "./ReturnOrderPopup/ReturnOrderPopup";

const Card = ({
  id,
  customer,
  date,
  totalPrice,
  advanceAmount,
  balanceAmount,
  itemName,
  rentalItems,
  status,
  addToast,
  onRedirectToCameraList,
  toDate,
  setToDate,
  bookingEntryStatus,
  formatDate,
  fetchData
}) => {
  const [modalOpen, setModalOpen] = useState(false);

  const closeReturnModal = () => {
    setModalOpen(false);
  };

  const isBookingReturned = bookingEntryStatus === "Returned" || bookingEntryStatus === "Document pending to return";

  return (
    <div className="border border-gray-500 w-full h-64 max-w-xs bg-white rounded-lg shadow-lg flex flex-col hover:border-yellow-500">
      {/* Header Section */}
      <div className="flex justify-between items-center p-2">
        <p className="text-gray-600 font-semibold text-base">{id}</p>
        <button
          className={`px-3 py-0.25 text-white text-xs rounded-lg ${
            isBookingReturned
              ? "bg-green-700"
              : status === "Active"
              ? "bg-green-500"
              : status === "Overdue"
              ? "bg-red-500"
              : status === "Due Today"
              ? "bg-orange-500"
              : status === "Due Tomorrow"
              ? "bg-blue-500"
              : bookingEntryStatus === "Partially Returned"
              ? "bg-gray-900"
              : "bg-gray-500"
          }`}
        >
          {isBookingReturned
            ? "Returned"
            : bookingEntryStatus === "Partially Returned"
            ? "Partially Returned"
            : status}
        </button>
      </div>
      <div className="flex-grow p-2 font-barlow overflow-hidden">
        <p className="font-semibold mt-1 mb-1 truncate">
          <span className="text-gray-400"> {itemName}</span>
        </p>
        <div className="flex items-center">
          <UserIcon className="w-5 h-5 text-yellow-600 mr-3" />
          <h2 className="text-lg font-semibold">{customer}</h2>
        </div>
        <div className="flex items-center mb-2">
          <CalendarIcon className="w-5 h-5 text-yellow-600 mr-3" />
          <h3 className="text-lg">{date}</h3>
        </div>
        <div className="flex justify-between ">
          <p className="font-semibold">Total Agreement</p>
          <p className="mr-3 text-gray-600">Rs {totalPrice}</p>
        </div>
        <div className="flex justify-between ">
          <p className="font-semibold text-base">Advance Amount</p>
          <p className="mr-3 text-gray-600">Rs {advanceAmount}</p>
        </div>
        <div className="flex justify-between mb-2">
          <p className="font-semibold">Balance Amount</p>
          <p className="mr-3 text-gray-600">Rs {balanceAmount}</p>
        </div>
      </div>
      <div>
        <button
          onClick={() => {
            {
              setModalOpen(true);
            }
          }}
          className="w-full text-black rounded-b-lg mt-auto bg-yellow-500"
        >
          {bookingEntryStatus === "Returned"
            ? "RETURNED"
            : bookingEntryStatus === "Partially Returned"
            ? "PARTIALLY RETURNED"
            : "RETURN PROCESS"}
        </button>

        <ReturnOrderPopup
          show={modalOpen}
          onClose={() => setModalOpen(false)}
          rentalItems={rentalItems}
          id={id}
          date={date}
          addToast={addToast}
          onRedirectToCameraList={onRedirectToCameraList}
          toDate={toDate}
          setToDate={setToDate}
          closeReturnModal={closeReturnModal}
          isBookingReturned={isBookingReturned}
          formatDate={formatDate}
          fetchData={fetchData}
        />
      </div>
    </div>
  );
};

export default Card;
