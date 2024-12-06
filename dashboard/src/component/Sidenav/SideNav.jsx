import React, { useState, useEffect } from "react";
import { getBrands, getCustomerLists } from "../../services/api.jsx";
import { PiCaretUpDownLight } from "react-icons/pi";
import "react-datepicker/dist/react-datepicker.css";
import DatePicker from "react-datepicker";

const SideNav = ({
  onTabChange,
  selectedCategory,
  setSelectedCategory,
  selectedBrands,
  setSelectedBrands,
  onFiltersChange,
  categories,
  onDateChange,
  selectedCustomer,
  setSelectedCustomer,
}) => {
  const [activeTab, setActiveTab] = useState("rental");
  const [actualReturnDate, setActualReturnDate] = useState(null);
  const [extendpickupDate, setExtendPickupDate] = useState(null);
  const [extendreturnDate, setExtendReturnDate] = useState(null);
  const [extendactualReturnDate, setExtendActualReturnDate] = useState(null);
  const [brands, setBrands] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [pickupDate, setPickupDate] = useState("");
  const [returnDate, setReturnDate] = useState("");

  const handleDateChange = (type, date) => {
    if (type === "pickup") {
      setPickupDate(date);
    } else if (type === "return") {
      setReturnDate(date);
    } else if (type === "actual_return") {
      setActualReturnDate(date);
    }
    onDateChange(type, date);
  };

  useEffect(() => {
    const fetchBrands = async () => {
      try {
        const response = await getBrands();
        const formattedData = response.map((brand_data) => ({
          id: brand_data.brand_id,
          name: brand_data.brand_name,
          item_count: brand_data.item_count,
        }));
        setBrands(formattedData);
      } catch (error) {
        console.error("Error fetching brands:", error);
      }
    };
    const fetchCustomers = async () => {
      try {
        const response = await getCustomerLists();
        const formattedData = response.map((customer_data) => ({
          customer_id: customer_data.name,
          customer_name: customer_data.customer_name,
        }));
        setCustomers(formattedData);
      } catch (error) {
        console.error("Error fetching customer lists:", error);
      }
    };

    fetchBrands();
    fetchCustomers();
  }, []);

  const handleClearFilter = () => {
    setSelectedCategory("");
    setSelectedBrands("");
    onFiltersChange("", "");
    setPickupDate("");
    setReturnDate("")
    setActualReturnDate("")
  };

  return (
    <div>
      <div className="px-5 py-1 max-full  border-r border-gray-300 text-sm">
        {/* Tab buttons */}
        <div className="flex flex-wrap mb-4 gap-1">
          <button
            className={`flex-1 px-4 py-2 cursor-pointer border border-black rounded-lg text-center transition-colors duration-300 ${
              activeTab === "rental"
                ? "bg-[#F5C725] text-white border-none"
                : "bg-white text-black"
            }`}
            onClick={() => {
              setActiveTab("rental");
              onTabChange("rental");
            }}
          >
            RENTAL
          </button>
          <button
            className={`flex-1  px-4 py-2 cursor-pointer border border-black rounded-lg text-center transition-colors duration-300 ${
              activeTab === "return"
                ? "bg-[#F5C725] text-white border-none"
                : "bg-white text-black"
            }`}
            onClick={() => {
              setActiveTab("return");
              onTabChange("return");
            }}
          >
            RETURN
          </button>
        </div>

        {activeTab === "rental" && (
          <div>
            <div className="mb-4">
              <label htmlFor="customer" className="block text-gray-700 mt-4">
                SELECT CUSTOMER
              </label>
              <select
                id="customer"
                value={selectedCustomer}
                onChange={(e) => setSelectedCustomer(e.target.value)}
                className="w-full px-3 py-2 mt-1 border rounded-lg bg-[#4B5150] text-white placeholder-gray-400 text-sm"
              >
                <option value="">Select a Customer</option>
                {customers.map((customer) => (
                  <option
                    key={customer.customer_id}
                    value={customer.customer_name}
                  >
                    {customer.customer_name}
                  </option>
                ))}
              </select>
              <button className="mt-2 px-3 py-2 bg-white-700 text-grey border border-gray-800 hover:bg-[#F5C725] rounded-md">
                + Add New Customer
              </button>
            </div>
            <button
              onClick={handleClearFilter}
              className="mt-2 px-2 mb-2 w-full py-1 bg-[#F5C725] text-grey rounded-xl hover:bg-yellow-500"
            >
              Clear Filters
            </button>

            <div className="mb-4 flex items-center bg-[#4B5150] rounded-lg">
              <label
                htmlFor="pickup"
                className="text-gray-700 bg-[#F5C725] px-4 py-3 w-[180px]  rounded-lg "
              >
                PICKUP
              </label>
              <DatePicker
                selected={pickupDate}
                onChange={(date) => handleDateChange("pickup", date)}
                dateFormat="yyyy-MM-dd HH:mm:ss"
                showTimeSelect
                timeFormat="HH:mm"
                timeIntervals={1}
                className="w-full px-2 py-2 text-gray-300 bg-[#4B5150] rounded-lg border border-gray-700 placeholder-gray-400"
                placeholderText="MM-DD-YY"
              />
            </div>

            <div className="mb-4 flex items-center bg-[#4B5150] rounded-lg">
              <label
                htmlFor="return"
                className="text-gray-700 bg-[#F5C725] px-4 py-3 w-[180px] rounded-lg "
              >
                RETURN
              </label>
              <DatePicker
                selected={returnDate}
                onChange={(date) => handleDateChange("return", date)}
                dateFormat="yyyy-MM-dd HH:mm:ss"
                showTimeSelect
                timeFormat="HH:mm"
                timeIntervals={1}
                className="w-full px-2 py-2 text-gray-300 bg-[#4B5150] rounded-lg border border-gray-700 placeholder-gray-400"
                placeholderText="MM-DD-YY"
              />
            </div>

            <div className="mb-4 flex items-center bg-[#4B5150] rounded-lg">
              <label
                htmlFor="actualreturn"
                className="text-gray-700 bg-[#F5C725] px-4 py-3 w-[180px] rounded-lg"
              >
                ACTUAL RETURN
              </label>
              <DatePicker
                selected={actualReturnDate}
                onChange={(date) => handleDateChange("actual_return", date)}
                dateFormat="dd/MM/yyyy h:mm aa"
                showTimeSelect
                timeFormat="HH:mm"
                timeIntervals={1}
                className="w-full px-2 py-2 text-gray-300 bg-[#4B5150] rounded-lg border border-gray-700 placeholder-gray-400"
                placeholderText="MM-DD-YY"
              />
            </div>

            <div className="mb-4">
              <label htmlFor="brand" className="block text-gray-700 ">
                Brand
              </label>
              <select
                id="brand"
                value={selectedBrands}
                onChange={(e) => setSelectedBrands(e.target.value)}
                className="w-full px-3 py-2 mt-1 border text-sm rounded-lg bg-[#4B5150] text-white"
              >
                <option value="">Select a Brand</option>
                {brands.map((brand) => (
                  <option key={brand.id} value={brand.name}>
                    {brand.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-4">
              <label htmlFor="category" className="block text-gray-700">
                Category
              </label>
              <select
                id="category"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3 py-2 mt-1 border text-sm rounded-lg bg-[#4B5150] text-white"
              >
                <option value="">Select a Category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.name}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-4">
              <label htmlFor="discountAmount" className="block text-gray-700">
                Discount Amount
              </label>
              <input
                type="number"
                id="discountAmount"
                placeholder="0.00"
                className="w-full px-3 text-sm py-1 mt-1 border rounded-lg bg-[#4B5150] text-white placeholder-gray-400"
              />
            </div>

            <div className="mb-4">
              <label
                htmlFor="discountPercentage"
                className="block text-gray-700"
              >
                Discount Percentage
              </label>
              <input
                type="number"
                id="discountPercentage"
                placeholder="0"
                className="w-full px-3 text-sm py-1 mt-1 border rounded-lg bg-[#4B5150] text-white placeholder-gray-400"
              />
            </div>

            <div className="mb-4">
              <input
                type="text"
                id="specialdiscounts"
                placeholder="Special Discounts"
                className="w-full px-3 text-sm py-1 mt-1 border rounded-lg bg-[#4B5150] text-white placeholder-gray-400"
              />
            </div>

            <button className="mt-2 px-2 w-full py-1 bg-[#F5C725] text-grey rounded-lg hover:bg-yellow-500">
              Apply Discount
            </button>
          </div>
        )}

        {activeTab === "return" && (
          <div>
            <div className="mb-4">
              <label htmlFor="customer" className="block text-gray-700 mt-4">
                RENTAL RETURN PROCESS
              </label>
              <button className="bg-[#4B5150] p-2 h-8 rounded-md w-full flex items-center justify-between">
                <span className="text-white">Filter by Customer</span>
                <PiCaretUpDownLight fill="bg-[#F5C725]" />
              </button>
              <button className="bg-[#4B5150] p-2 h-8 mt-2 rounded-md w-full flex items-center justify-between">
                <span className="text-white">Filter by Model</span>
                <PiCaretUpDownLight fill="bg-[#F5C725]" />
              </button>
            </div>
            <button className="mt-2 px-2 mb-2 w-full py-1 bg-[#F5C725] text-grey rounded-xl hover:bg-yellow-500">
              Clear Filters
            </button>
            <div className="mb-4 flex items-center bg-[#4B5150] rounded-lg">
              <label
                htmlFor="pickup"
                className="text-gray-700 bg-[#F5C725] px-4 py-3 w-[180px] rounded-lg "
              >
                PICKUP
              </label>
              <DatePicker
                selected={extendpickupDate}
                onChange={(date) => setExtendPickupDate(date)}
                dateFormat="dd/MM/yyyy h:mm aa"
                showTimeSelect
                timeFormat="HH:mm"
                timeIntervals={1}
                className="w-full px-2 py-2 text-gray-300 bg-[#4B5150] rounded-lg border border-gray-700 placeholder-gray-400"
                placeholderText="MM-DD-YY"
              />
            </div>

            <div className="mb-4 flex items-center bg-[#4B5150] rounded-lg">
              <label
                htmlFor="return"
                className="text-gray-700 bg-[#F5C725] px-4 py-3 w-[180px] rounded-lg "
              >
                RETURN
              </label>
              <DatePicker
                selected={extendreturnDate}
                onChange={(date) => setExtendReturnDate(date)}
                dateFormat="dd/MM/yyyy h:mm aa"
                showTimeSelect
                timeFormat="HH:mm"
                timeIntervals={1}
                className="w-full px-2 py-2 text-gray-300 bg-[#4B5150] rounded-lg border border-gray-700 placeholder-gray-400"
                placeholderText="MM-DD-YY"
              />
            </div>

            <div className="mb-4 flex items-center bg-[#4B5150] rounded-lg">
              <label
                htmlFor="actualreturn"
                className="text-gray-700 bg-[#F5C725] px-4 py-3 w-[180px] rounded-lg "
              >
                ACTUAL RETURN
              </label>
              <DatePicker
                selected={extendactualReturnDate}
                onChange={(date) => setExtendActualReturnDate(date)}
                dateFormat="dd/MM/yyyy h:mm aa"
                showTimeSelect
                timeFormat="HH:mm"
                timeIntervals={1}
                className="w-full px-2 py-2 text-gray-300 bg-[#4B5150] rounded-lg border border-gray-700 placeholder-gray-400"
                placeholderText="MM-DD-YY"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SideNav;
