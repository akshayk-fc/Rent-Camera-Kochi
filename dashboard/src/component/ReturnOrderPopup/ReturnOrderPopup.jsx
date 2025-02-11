import React, { useState, useEffect } from "react";
import { FaCalendarMinus } from "react-icons/fa";
import "react-datepicker/dist/react-datepicker.css";
import DatePicker from "react-datepicker";
import InventoryItem from "./InventoryItem";
import AvailabilityStatusModal from "../ConfirmationModal/AvailabilityStatusModal";
import { getWarehouseList, getServiceItem } from "../../services/api";
import { IoMdClose } from "react-icons/io";

function ReturnOrderPopup({
  show,
  onClose,
  rentalItems,
  id,
  date,
  addToast,
  onRedirectToCameraList,
  toDate,
  setToDate,
}) {
  const [activeTab, setActiveTab] = useState("return");
  const [showAdditionalCharge, setShowAdditionalCharge] = useState(false);
  const [isExtendModalOpen, setExtendModalOpen] = useState(false);
  const [warehouses, setWarehouses] = useState([]);
  const [selectedWarehouse, setSelectedWarehouse] = useState(null);
  const [activeElement, setActiveElement] = useState("dropdown");
  const [serviceItem, setServiceItem] = useState([]);

  const handleOpenExtendModal = () => setExtendModalOpen(true);
  const handleCloseExtendModal = () => setExtendModalOpen(false);

  const handleServiceClick = () => {
    setActiveElement("service");
  };

  const handleDropdownChange = (e) => {
    setSelectedWarehouse(e.target.value);
    setActiveElement("dropdown");
  };

  useEffect(() => {
    const fetchWarehouses = async () => {
      try {
        const data = await getWarehouseList();
        setWarehouses(data);

        const defaultWarehouse = data.find(
          (wh) => wh.warehouse_name === "Stores"
        );
        if (defaultWarehouse) {
          setSelectedWarehouse(
            `Warehouse - ${defaultWarehouse.warehouse_name}`
          );
          setActiveElement("dropdown");
        }
      } catch (error) {
        console.error("Error fetching warehouses:", error);
      }
    };

    const fetchServiceItem = async () => {
      try {
        const data = await getServiceItem();
        setServiceItem(data);
        
      } catch (error) {
        console.error("Error fetching service:", error);
      }
    };

    fetchWarehouses();
    fetchServiceItem();
  }, []);


  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-gray-800 bg-opacity-50 z-40 flex justify-center items-center px-4">
      <div className="bg-white p-4 rounded-lg shadow-lg w-full max-w-4xl max-h-full overflow-auto relative">
        <button
          className="absolute top-4 right-4 bg-transparent border-none text-md cursor-pointer p-1 rounded-full flex items-center justify-center hover:bg-gray-200"
          onClick={onClose}
        >
          <IoMdClose />
        </button>
        <div className="border border-yellow-400 p-6 rounded-lg">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
            <h1 className="text-lg sm:text-xl font-bold mb-4 sm:mb-0">
              Process {activeTab === "return" ? "Return" : "Extend"} for Order{" "}
              <span className="text-gray-600">{id}</span>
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
                  {rentalItems.map((item, index) => (
                    <InventoryItem key={index} name={item.item_name} />
                  ))}
                </div>

                <div className="flex space-x-4 mt-4 sm:mt-0">
                  {/* <div className="flex flex-col space-y-2">
                    <button className="text-gray-700 px-3 py-1 text-sm rounded-lg border border-black text-left">
                      Accept
                    </button>
                    <button className="text-gray-700 px-3 py-1 text-sm rounded-lg border border-black text-left">
                      Accept
                    </button>
                  </div> */}
                  <div className="flex flex-col space-y-2">
                    <button
                      className={`bg-white text-left text-sm text-gray-700 px-5 py-1 rounded-lg border ${
                        activeElement === "service"
                          ? "border-yellow-400 bg-yellow-400"
                          : "border-black"
                      } hover:bg-yellow-400 hover:border-yellow-400`}
                      onClick={handleServiceClick}
                    >
                      Service
                    </button>
                    <div className="flex flex-col space-y-2">
                      <select
                        id="warehouse"
                        className={`bg-white text-gray-700 text-sm px-2 py-1 rounded-lg border ${
                          activeElement === "dropdown"
                            ? "border-yellow-400 bg-yellow-400"
                            : "border-black"
                        } focus:outline-none cursor-pointer`}
                        value={selectedWarehouse || ""}
                        onChange={handleDropdownChange}
                      >
                        <option value="" disabled>
                          Select a Warehouse
                        </option>
                        {warehouses.map((warehouse, index) => (
                          <option
                            key={index}
                            value={`Warehouse - ${warehouse.warehouse_name}`}
                          >
                            {`Warehouse - ${warehouse.warehouse_name}`}
                          </option>
                        ))}
                      </select>
                    </div>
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
                className="w-full border rounded-lg p-2 mt-4 shadow-sm focus:outline-none focus:ring-2 focus:ring-yellow-400 bg-[#4B5150] text-white"
              ></textarea>

              <div className="flex justify-between mt-4">
                <button
                  className="text-black px-4 py-2 rounded-lg border bg-yellow-400 border-yellow-400 text-sm cursor-pointer"
                  onClick={() => setShowAdditionalCharge(!showAdditionalCharge)}
                >
                  + Add Additional Charges
                </button>
              </div>
              {showAdditionalCharge && (
                <div className="mt-2">
                  <div className="bg-yellow-400 px-3 py-1 text-black text-sm font-semibold rounded-sm flex justify-between">
                    <span>Items</span>
                    <span>Amount (INR)</span>
                  </div>
                  {serviceItem.map((data, index) => (
                    <div
                      key={index}
                      className="mt-1 bg-[#4B5150] px-3 py-1 text-white text-sm font-semibold rounded-sm flex justify-between"
                    >
                      <span>{data.item_name}</span>
                      {/* <span>Rs: 1500/-</span> */}
                    </div>
                  ))}
                  <button className="mt-1 bg-yellow-400 px-3 py-1 w-auto text-sm text-black rounded-md hover:bg-yellow-500">
                    + Add Items
                  </button>
                </div>
              )}
              <div className="flex justify-end mt-4">
                <button
                  className="text-black px-4 py-2 rounded-lg border bg-yellow-400 border-yellow-400 text-sm font-bold cursor-pointer"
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
                  {rentalItems.map((item, index) => (
                    <InventoryItem key={index} name={item.item_name} />
                  ))}
                </div>

                {/* <div className="flex space-x-4 mt-4 sm:mt-0">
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
                </div> */}
              </div>

              {/* <div className="relative w-full sm:w-64 mt-10">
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
              </div> */}

              <div className="flex justify-end mt-4">
                <button
                  className="text-black px-4 py-2 rounded-lg border bg-yellow-400 border-yellow-400 text-sm font-bold"
                  onClick={handleOpenExtendModal}
                >
                  Extend Booking
                </button>
              </div>
            </>
          )}
        </div>
      </div>
      <AvailabilityStatusModal
        isOpen={isExtendModalOpen}
        onClose={handleCloseExtendModal}
        bookingId={id}
        actualToDate={date}
        addToast={addToast}
        onRedirectToCameraList={onRedirectToCameraList}
        toDate={toDate}
        setToDate={setToDate}
      />
    </div>
  );
}

export default ReturnOrderPopup;
