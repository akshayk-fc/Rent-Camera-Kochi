import React, { useState } from "react";
import { FaCalendarMinus } from "react-icons/fa";
import "react-datepicker/dist/react-datepicker.css";
import DatePicker from "react-datepicker";

const InventoryItem = ({ name }) => {
  const [expanded, setExpanded] = useState(false);
  const handleTextAreaClick = (e) => {
    e.stopPropagation();
  };

  return (
    <div
      className="border-b border-yellow-400 p-2 bg-white cursor-pointer flex justify-between items-center"
      onClick={() => setExpanded(!expanded)}
      onMouseLeave={() => setExpanded(false)}
    >
      <div className="flex-1">
        <div className="flex justify-between items-center">
          <span className="font-bold text-sm">{name}</span>
          <span className="text-gray-500">{expanded ? "-" : "+"}</span>
        </div>
        {expanded && (
          <div className="mt-2">
            <textarea
              className="w-full border p-1 focus:outline-none focus:ring-2 focus:ring-yellow-400 bg-gray-700 text-sm text-white"
              placeholder="Remarks (Optional)"
              onClick={handleTextAreaClick}
            />
          </div>
        )}
      </div>
    </div>
  );
};

function ReturnOrderPopup({ show, onClose }) {
  const [activeTab, setActiveTab] = useState("return");
  const [startDate, setStartDate] = useState(null);

  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-gray-800 bg-opacity-50 z-40 flex justify-center items-center px-4">
      <button
          className="absolute top-2 right-2 text-gray-600 hover:text-black p-1 rounded-full"
          onClick={onClose}
        >
          ✖
        </button>
      <div className="bg-white p-4 rounded-lg shadow-lg w-full max-w-4xl max-h-full overflow-auto relative">
        

        <div className="border border-yellow-400 p-4 rounded-lg">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
            <h1 className="text-lg sm:text-xl font-bold mb-4 sm:mb-0">
              Process {activeTab === "return" ? "Return" : "Extend"} for Order{" "}
              <span className="text-gray-600">ID 12345678</span>
            </h1>
            <div className="flex space-x-2">
              <button
                className={`${
                  activeTab === "return"
                    ? "bg-yellow-400 text-black border border-yellow-400"
                    : "bg-white text-gray-700"
                } px-2 py-1 rounded text-sm border hover:bg-yellow-400 border-gray-800 hover:border-yellow-400`}
                onClick={() => setActiveTab("return")}
              >
                Return Booking
              </button>
              <button
                className={`${
                  activeTab === "extend"
                    ? "bg-yellow-400 text-black border border-yellow-400"
                    : "bg-white text-gray-700"
                } px-2 py-1 rounded text-sm border hover:bg-yellow-400 border-gray-800 hover:border-yellow-400`}
                onClick={() => setActiveTab("extend")}
              >
                Extend Booking
              </button>
            </div>
          </div>

          {activeTab === "return" && (
            <>
              <div className="bg-yellow-400 text-black px-4 py-2 rounded-t-md mb-4 mt-5 w-full">
                Items
              </div>

              <div className="flex flex-col sm:flex-row sm:space-x-4">
                <div className="flex-1">
                  {[
                    "Canon 5D Mark III Body",
                    "SD 64",
                    "Camera Front Cap",
                    "Battery-2NOS",
                  ].map((item, index) => (
                    <InventoryItem key={index} name={item} />
                  ))}
                </div>

                <div className="flex space-x-4 mt-4 sm:mt-0">
                  <div className="flex flex-col space-y-2">
                    <button className="text-gray-700 px-3 py-1 text-sm rounded-lg border border-black text-left">
                      Accept
                    </button>
                    <button className="text-gray-700 px-3 py-1 text-sm rounded-lg border border-black text-left">
                      Accept
                    </button>
                  </div>
                  <div className="flex flex-col space-y-2">
                    <button className="bg-white text-left hover:bg-yellow-400 text-sm text-gray-700 px-5 py-1 rounded-lg border border-black hover:border-yellow-400">
                      Service
                    </button>
                    <button className="bg-white hover:bg-yellow-400 text-gray-400 px-5 py-1 text-sm rounded-lg border border-black hover:border-yellow-400">
                      Warehouse
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex flex-col space-y-4 mt-4">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    className="form-checkbox accent-[#F5C725]"
                  />
                  <span className="ml-2 text-gray-700 text-sm">
                    Black List the Customer
                  </span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    className="form-checkbox accent-[#F5C725]"
                    defaultChecked
                  />
                  <span className="ml-2 text-gray-700 text-sm">
                    Yellow List the Customer
                  </span>
                </label>
              </div>

              <textarea
                placeholder="Add remarks (Optional)"
                className="w-full border rounded-lg p-2 mt-4 shadow-sm focus:outline-none focus:ring-2 focus:ring-yellow-400 bg-gray-700 text-white"
              ></textarea>

              <div className="flex justify-between mt-4">
                <button className="text-black px-4 py-2 rounded-lg border bg-yellow-400 border-yellow-400 text-sm">
                  + Add Additional Charges
                </button>
                </div>
                <div className="flex justify-end mt-4">
                <button
                  className="text-black px-4 py-2 rounded-lg border bg-yellow-400 border-yellow-400 text-sm font-bold"
                  onClick={onClose}
                >
                  Return Booking
                </button>
              </div>
            </>
          )}

          {activeTab === "extend" && (
            <>
              <div className="bg-yellow-400 text-black px-4 py-2 rounded-t-md mb-4 mt-5 w-full">
                Items
              </div>

              <div className="flex flex-col sm:flex-row sm:space-x-4">
                <div className="flex-1">
                  {[
                    "Canon 5D Mark III Body",
                    "SD 64",
                    "Camera Front Cap",
                    "Battery-2NOS",
                  ].map((item, index) => (
                    <InventoryItem key={index} name={item} />
                  ))}
                </div>

                <div className="flex space-x-4 mt-4 sm:mt-0">
                  <div className="flex flex-col space-y-2">
                    <button className="text-gray-700 px-3 py-1 text-sm rounded-lg border border-black text-left">
                      Accept
                    </button>
                    <button className="text-gray-700 px-3 py-1 text-sm rounded-lg border border-black text-left">
                      Accept
                    </button>
                  </div>
                  <div className="flex flex-col space-y-2">
                    <button className="bg-white hover:bg-yellow-400 text-gray-800 px-4 py-1 text-sm rounded-lg border border-black hover:border-yellow-400">
                      Service
                    </button>
                    <button className="bg-white hover:bg-yellow-400 text-gray-400 px-4 py-1 text-sm rounded-lg border border-black hover:border-yellow-400">
                      Warehouse
                    </button>
                  </div>
                </div>
              </div>

              <div className="relative w-full sm:w-64 mt-10">
                <DatePicker
                  selected={startDate}
                  onChange={(date) => setStartDate(date)}
                  dateFormat="dd/MM/yyyy"
                  className="w-full pr-20 px-2 py-2 text-gray-300 bg-gray-800 rounded-lg border border-gray-600 placeholder-gray-400"
                  placeholderText="day/month/year"
                />
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                  <FaCalendarMinus className="text-yellow-500" />
                </div>
              </div>

              <div className="flex justify-end mt-4">
                <button
                  className="text-black px-4 py-2 rounded-lg border bg-yellow-400 border-yellow-400 text-sm font-bold"
                  onClick={onClose}
                >
                  Extend Booking
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default ReturnOrderPopup;
