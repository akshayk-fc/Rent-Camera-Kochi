import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  getBrands,
  getCustomerLists,
  getCategories,
  getWarehouseList,
  getUserWarehouse,
  getAllWarehouseList,
} from "../../services/api.jsx";
import { PiCaretUpDownLight } from "react-icons/pi";
import "react-datepicker/dist/react-datepicker.css";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import { renderTimeViewClock } from "@mui/x-date-pickers/timeViewRenderers";
import { MdOutlineClear } from "react-icons/md";
import dayjs from "dayjs";
import { VITE_PUBLIC_ADD_CUSTOMER_URL } from "../../../../constants.js";

const SideNav = ({
  onTabChange,
  selectedCategory,
  setSelectedCategory,
  selectedBrands,
  setSelectedBrands,
  onDateChange,
  pickupDate,
  returnDate,
  actualReturnDate,
  selectedCustomer,
  setSelectedCustomer,
  onClearFilter,
  activeTab,
  setActiveTab,
  isDateFieldDisabled,
  isDropdownOpen,
  setIsDropdownOpen,
  forceAvailable,
  filterCustomer,
  setFilterCustomer,
  allBookingData,
  setFinancialData,
  setFilterWarehouse,
  filterWarehouse,
  setCurrentPageBooking,
  setSelectedWarehouse,
  extendpickupDate,
  setExtendPickupDate,
  extendreturnDate,
  setExtendReturnDate,
  selectedWarehouse,
  setCurrentPage,
  isLoading,
  addToast,
  setIsUserWarehouse,
  isUserWarehouse,
  setMainCartItems,
  setFilterDateStatus,
  setIsDateDropdownOpen,
  filterDateStatus,
  isDateDropdownOpen,
  selectedItemAvailStatus,
  setSelectedItemAvailStatus,
  setIsItemStatusDropOpen,
  isItemStatusDropOpen,
  selectedSecurityDocStatus,
  setSelectedSecurityDocStatus,
  isSecurityDocStatusDropOpen,
  setIsSecurityDocStatusDropOpen,
}) => {
  // state for storing the fetched items from the api.

  const [brands, setBrands] = useState([]);
  const [categories, setCategories] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [allWarehouse, setAllWarehouse] = useState([]);
  const [customers, setCustomers] = useState([]);

  // fetches all the data from the api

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
        addToast(error.message || "Error fetching brands", "error");
      }
    };

    const fetchWarehouses = async () => {
      try {
        const userWarehouse = await getUserWarehouse();

        if (userWarehouse) {
          setIsUserWarehouse(true);
          if (Array.isArray(userWarehouse)) {
            setWarehouses(userWarehouse);
            setSelectedWarehouse(userWarehouse[0]?.warehouse || "");
          } else if (userWarehouse.warehouse_name) {
            const formattedData = [
              {
                id: userWarehouse.warehouse_name,
                warehouse_name: userWarehouse.warehouse_name,
              },
            ];
            setWarehouses(formattedData);
            setSelectedWarehouse(formattedData[0].warehouse_name);
          }
        } else {
          const response = await getWarehouseList();
          setIsUserWarehouse(false);
          const formattedData = response.map((warehouse_data) => ({
            id: warehouse_data.warehouse_id,
            warehouse_name: warehouse_data.warehouse,
          }));
          setWarehouses(formattedData);
        }
      } catch (error) {
        addToast(error.message || "Failed to fetch data", "error");
      }
    };

    const fetchCustomers = async () => {
      try {
        const response = await getCustomerLists();
        const formattedData = response.map((customer_data) => ({
          customer_id: customer_data.customer_id,
          customer_name: customer_data.customer_name,
          customer_phone: customer_data.mobile_no,
          bookings: customer_data.bookings || [], // <-- use 'bookings' here
        }));
        setCustomers(formattedData);
      } catch (error) {
        addToast(error.message || "Error fetching customer lists", "error");
      }
    };

    const fetchCategories = async () => {
      try {
        const response = await getCategories();
        const formattedData = response.map((category_data) => ({
          id: category_data.category_id,
          name: category_data.category_name,
          item_count: category_data.item_count,
        }));
        setCategories(formattedData);
      } catch (error) {
        addToast(error.message || "Error fetching categories", "error");
      }
    };

    const fetchAllWarehouse = async () => {
      try {
        const response = await getAllWarehouseList();
        const formattedData = response.map((warehouse_list) => ({
          warehouse_id: warehouse_list.warehouse,
        }));
        setAllWarehouse(formattedData);
      } catch (error) {
        addToast(error.message || "Error fetching warehouse", "error");
      }
    };

    fetchBrands();
    fetchCustomers();
    fetchCategories();
    fetchWarehouses();
    fetchAllWarehouse();
  }, []);

  // customer functionality in rental screen
  const [customerSearchTerm, setCustomerSearchTerm] = useState("");

  const filterRentalCustomer = customers.filter(
    (customer) =>
      customer.customer_id
        .toLowerCase()
        .includes(customerSearchTerm.toLowerCase()) ||
      customer.customer_phone
        ?.toLowerCase()
        .includes(customerSearchTerm.toLowerCase())
  );

  const handleSelectCustomer = (customerId) => {
    const selected = customers.find((c) => c.customer_id === customerId);
    setSelectedCustomer(customerId);
    setIsDropdownOpen(false);

    const hasOverdue = selected?.bookings?.some(
      (booking) => booking.return_status === "Overdue"
    );

    if (hasOverdue) {
      addToast(
        `Warning: ${selected.customer_name} has overdue booking(s)!`,
        "warning"
      );
    }
  };

  const addCustomer = () => {
    const redirectUrl = `${VITE_PUBLIC_ADD_CUSTOMER_URL}`;
    window.location.href = redirectUrl;
  };

  const clearCustomer = (e) => {
    e.stopPropagation();
    setSelectedCustomer("");
    setCustomerSearchTerm("");
    setMainCartItems([]);
  };

  // Pickup date functionalities in rental screen

  const handleDateChange = (type, date) => {
    onDateChange(type, date);
  };

  // category functionalities in rental screen

  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);

  const handleSelectCategory = (categoryName) => {
    setSelectedCategory(categoryName);
    setIsCategoryDropdownOpen(false);
    setCurrentPage(1);
  };

  const clearCategoryFilter = (e) => {
    e.stopPropagation();
    setSelectedCategory("");
    setCategorySearchTerm("");
  };

  const [categorySearchTerm, setCategorySearchTerm] = useState("");

  const filteredCategories = categories.filter((category) =>
    category.name.toLowerCase().includes(categorySearchTerm.toLowerCase())
  );

  // brand functionalities in rental screen

  const [isBrandDropdownOpen, setIsBrandDropdownOpen] = useState(false);
  const [brandSearchTerm, setBrandSearchTerm] = useState("");

  const clearBrandFilter = (e) => {
    e.stopPropagation();
    setSelectedBrands("");
    setBrandSearchTerm("");
  };

  const filteredBrands = brands.filter((brand) =>
    brand.name.toLowerCase().includes(brandSearchTerm.toLowerCase())
  );

  const handleSelectBrand = (brandName) => {
    setSelectedBrands(brandName);
    setIsBrandDropdownOpen(false);
    setCurrentPage(1);
  };

  // warehouse functionalities in rental screen

  const [isWarehouseDropdownOpen, setIsWarehouseDropdownOpen] = useState(false);
  const [warehouseSearchTerm, setWarehouseSearchTerm] = useState("");

  const handleSelectWarehouse = (warehouseName) => {
    setSelectedWarehouse(warehouseName);
    setIsWarehouseDropdownOpen(false);
    setCurrentPage(1);
  };

  const clearWarehouseFilter = (e) => {
    if (!isUserWarehouse) {
      e.stopPropagation();
      setSelectedWarehouse("");
      setWarehouseSearchTerm("");
    }
  };

  const filteredWarehouses = warehouses.filter((warehouse) =>
    warehouse.warehouse_name
      .toLowerCase()
      .includes(warehouseSearchTerm.toLowerCase())
  );

  // filter by item availability status

  const itemAvailStatusList = ["Available", "Reserved", "Rented"];

  const handleItemAvailStaus = (itemStatus) => {
    setSelectedItemAvailStatus(itemStatus);
    setIsItemStatusDropOpen(false);
    setCurrentPage(1);
  };

  const clearItemStatus = (e) => {
    e.stopPropagation();
    setSelectedItemAvailStatus("");
  };

  // RETURN SCREEN
  // filter by customer - booking entry

  const [customerSearchTermBooking, setCustomerSearchTermBooking] =
    useState("");

  const filterReturnCustomer = customers.filter(
    (customer) =>
      customer.customer_id
        .toLowerCase()
        .includes(customerSearchTermBooking.toLowerCase()) ||
      customer.customer_phone
        ?.toLowerCase()
        .includes(customerSearchTermBooking.toLowerCase())
  );

  const clearReturnCustomer = (e) => {
    e.stopPropagation();
    setFilterCustomer("");
    setCustomerSearchTermBooking("");
    applyFilters(
      "",
      filterDateStatus,
      extendpickupDate,
      extendreturnDate,
      filterWarehouse,
      selectedSalesInvoiceStatus,
      selectedSecurityDocStatus
    );
  };

  const handleFilterCustomer = (customerName) => {
    setFilterCustomer(customerName);
    setIsDropdownOpen(false);
    applyFilters(
      customerName,
      filterDateStatus,
      extendpickupDate,
      extendreturnDate,
      filterWarehouse,
      selectedSalesInvoiceStatus,
      selectedSecurityDocStatus
    );
  };

  // filter by warehouse - booking entry

  const [isFilterWarehouseDropdownOpen, setFilterWarehouseDropdownOpen] =
    useState(false);

  const [filterwarehouseSearchTerm, setfilterWarehouseSearchTerm] =
    useState("");

  const handleFilterWarehouse = (warehouseName) => {
    setFilterWarehouse(warehouseName);
    setFilterWarehouseDropdownOpen(false);
    applyFilters(
      filterCustomer,
      filterDateStatus,
      extendpickupDate,
      extendreturnDate,
      warehouseName,
      selectedSalesInvoiceStatus,
      selectedSecurityDocStatus
    );
  };

  const filteredAllWarehouses = allWarehouse.filter((warehouse) =>
    warehouse.warehouse_id
      .toLowerCase()
      .includes(filterwarehouseSearchTerm.toLowerCase())
  );

  const clearBookingWarehouseFilter = (e) => {
    e.stopPropagation();
    setFilterWarehouse("");
    setfilterWarehouseSearchTerm("");
    applyFilters(
      filterCustomer,
      filterDateStatus,
      extendpickupDate,
      extendreturnDate,
      "",
      selectedSalesInvoiceStatus,
      selectedSecurityDocStatus
    );
  };

  // Sales Invoice Status Filter
  const [isSalesInvoiceStatusDropdownOpen, setSalesInvoiceStatusDropdownOpen] =
    useState(false);
  const [salesInvoiceStatusSearchTerm, setSalesInvoiceStatusSearchTerm] =
    useState("");
  const [selectedSalesInvoiceStatus, setSelectedSalesInvoiceStatus] =
    useState("");

  const salesInvoiceStatusOptions = [
    "Paid",
    "Partly Paid",
    "Unpaid",
    "Overdue",
  ];

  const filteredSalesInvoiceStatuses = useMemo(() => {
    return salesInvoiceStatusOptions.filter((status) =>
      status.toLowerCase().includes(salesInvoiceStatusSearchTerm.toLowerCase())
    );
  }, [salesInvoiceStatusSearchTerm]);

  const handleFilterSalesInvoiceStatus = (status) => {
    setSelectedSalesInvoiceStatus(status);
    setSalesInvoiceStatusDropdownOpen(false);
    applyFilters(
      filterCustomer,
      filterDateStatus,
      extendpickupDate,
      extendreturnDate,
      filterWarehouse,
      status,
      selectedSecurityDocStatus
    );
  };

  const clearSalesInvoiceStatus = (e) => {
    e.stopPropagation();
    setSelectedSalesInvoiceStatus("");
    setSalesInvoiceStatusSearchTerm("");
    applyFilters(
      filterCustomer,
      filterDateStatus,
      extendpickupDate,
      extendreturnDate,
      filterWarehouse,
      "",
      selectedSecurityDocStatus
    );
  };

  // Security Document Status Filter
  const [securityDocStatusSearchTerm, setSecurityDocStatusSearchTerm] =
    useState("");

  const securityDocStatusOptions = [
    "Document Returned",
    "Document Pending To Return",
  ];

  const filteredSecurityDocStatuses = useMemo(() => {
    return securityDocStatusOptions.filter((status) =>
      status.toLowerCase().includes(securityDocStatusSearchTerm.toLowerCase())
    );
  }, [securityDocStatusSearchTerm]);

  const handleFilterSecurityDocStatus = (status) => {
    setSelectedSecurityDocStatus(status);
    setIsSecurityDocStatusDropOpen(false);
    applyFilters(
      filterCustomer,
      filterDateStatus,
      extendpickupDate,
      extendreturnDate,
      filterWarehouse,
      selectedSalesInvoiceStatus,
      status
    );
  };

  const clearSecurityDocStatus = (e) => {
    e.stopPropagation();
    setSelectedSecurityDocStatus("");
    setSecurityDocStatusSearchTerm("");
    applyFilters(
      filterCustomer,
      filterDateStatus,
      extendpickupDate,
      extendreturnDate,
      filterWarehouse,
      selectedSalesInvoiceStatus,
      ""
    );
  };

  // filter by date status - booking entry

  const [dateStatusSearchTerm, setDateStatusSearchTerm] = useState("");

  const dateStatusOptions = [
    "Returned",
    "Partially Returned",
    "Due Today",
    "Due Tomorrow",
    "Active",
    "Upcoming",
    "Overdue",
  ];

  const handleFilterDateStatus = (dateStatus) => {
    setFilterDateStatus(dateStatus);
    setIsDateDropdownOpen(false); // assuming you track this separately
    applyFilters(
      filterCustomer,
      dateStatus,
      extendpickupDate,
      extendreturnDate,
      filterWarehouse,
      selectedSalesInvoiceStatus,
      selectedSecurityDocStatus
    );
  };

  const clearReturnStatus = (e) => {
    e.stopPropagation();
    setFilterDateStatus("");
    setDateStatusSearchTerm("");
    applyFilters(
      filterCustomer,
      "",
      extendpickupDate,
      extendreturnDate,
      filterWarehouse,
      selectedSalesInvoiceStatus,
      selectedSecurityDocStatus
    );
  };

  const filteredDateStatus = useMemo(() => {
    return dateStatusOptions.filter((status) =>
      status.toLowerCase().includes(dateStatusSearchTerm.toLowerCase())
    );
  }, [dateStatusSearchTerm]);

  // filter by from date - booking entry
  const handlePickupDateChange = (date) => {
    setExtendPickupDate(date); // store the actual dayjs object

    if (extendreturnDate && date && extendreturnDate.isBefore(date)) {
      setExtendReturnDate(null);
    } else {
      applyFilters(
        filterCustomer,
        filterDateStatus,
        date,
        extendreturnDate,
        filterWarehouse,
        selectedSalesInvoiceStatus,
        selectedSecurityDocStatus
      );
    }
  };

  const handleReturnDateChange = (date) => {
    if (extendpickupDate && date && date.isBefore(extendpickupDate)) {
      addToast("To Date cannot be earlier than From Date!", "error");
      return;
    }

    setExtendReturnDate(date);
    applyFilters(
      filterCustomer,
      filterDateStatus,
      extendpickupDate,
      date,
      filterWarehouse,
      selectedSalesInvoiceStatus,
      selectedSecurityDocStatus
    );
  };

  // COMMON FUNCTIONS
  // main funct for filtering the booking entry

  const applyFilters = (
    customerName,
    dateStatus,
    fromDate,
    toDate,
    warehouseName,
    invoiceStatus,
    securityDocStatus
  ) => {
    console.log("all booking Data", allBookingData);
    let filtered = [...allBookingData];

    if (customerName) {
      filtered = filtered.filter(
        (entry) => entry.customer_data === customerName
      );
    }

    if (dateStatus) {
      filtered = filtered.filter((entry) => entry.status === dateStatus);
    }

    if (fromDate && toDate) {
      filtered = filtered.filter((entry) => {
        const bookingDate = dayjs(entry.date);
        return bookingDate.isAfter(fromDate) && bookingDate.isBefore(toDate);
      });
    }

    if (warehouseName) {
      filtered = filtered.filter((entry) =>
        entry.rentalItems.some(
          (item) => item.warehouse && item.warehouse === warehouseName
        )
      );
    }

    if (invoiceStatus) {
      filtered = filtered.filter((entry) => {
        const invoices = entry.sales_invoices || [];
        if (!invoices.length) {
          return false;
        }

        const latestInvoice = invoices[invoices.length - 1];
        return latestInvoice.invoice_status === invoiceStatus;
      });
    }
    console.log('securityDocStatus', securityDocStatus);
    if (securityDocStatus) {
      filtered = filtered.filter(
        (entry) => entry.securityDocumentStatus === securityDocStatus
      );
    }

    setCurrentPageBooking(1);
    setFinancialData(filtered);
  };

  // to close all the dropdown when click outside

  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
        setIsBrandDropdownOpen(false);
        setIsCategoryDropdownOpen(false);
        setIsDateDropdownOpen(false);
      }
    };

    if (
      isDropdownOpen ||
      isBrandDropdownOpen ||
      isCategoryDropdownOpen ||
      isDateDropdownOpen
    ) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [
    isDropdownOpen,
    isBrandDropdownOpen,
    isCategoryDropdownOpen,
    isDateDropdownOpen,
  ]);

  return (
    <div>
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <div
          className="pl-5 pr-3 py-1 max-full text-sm"
          // pl-5 pr-3 py-1 max-full  border-r border-gray-300 text-sm
          ref={dropdownRef}
        >
          <div className="flex flex-wrap mb-4 gap-1">
            <button
              className={`flex-1 px-1 py-1 cursor-pointer border border-black rounded-lg text-center transition-colors duration-300 ${
                activeTab === "rental"
                  ? "bg-[#F5C725] text-white border-none"
                  : "bg-white text-black"
              }`}
              onClick={() => {
                setActiveTab("rental");
                onTabChange("rental");
                setFilterCustomer("");
                setFilterWarehouse("");
              }}
            >
              RENTAL
            </button>
            <button
              className={`flex-1  px-1 py-1 cursor-pointer border border-black rounded-lg text-center transition-colors duration-300 ${
                activeTab === "return"
                  ? "bg-[#F5C725] text-white border-none"
                  : "bg-white text-black"
              }`}
              onClick={() => {
                setActiveTab("return");
                onTabChange("return");
                // setSelectedCustomer("")
              }}
            >
              RETURN
            </button>
          </div>

          {activeTab === "rental" && (
            <div>
              <div className="mb-1">
                <label htmlFor="customer" className="block text-gray-700 mt-4">
                  SELECT CUSTOMER
                </label>
                <div className="relative">
                  <div
                    className="w-full px-3 py-1.5 mt-1 border rounded-lg bg-[#4B5150] text-white text-sm cursor-pointer flex items-center justify-between"
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  >
                    <span>{selectedCustomer || "Select a Customer"}</span>
                    {selectedCustomer && !forceAvailable && (
                      <span
                        className="ml-2 p-1 rounded-full bg-gray-600 hover:bg-gray-500 transition duration-200"
                        onClick={clearCustomer}
                      >
                        <MdOutlineClear className="text-white w-4 h-4 cursor-pointer" />
                      </span>
                    )}
                  </div>
                  {isDropdownOpen && !forceAvailable && (
                    <div className="absolute w-full mt-1 bg-[#4B5150] border rounded-lg shadow-lg z-10">
                      <input
                        type="text"
                        className="w-full px-3 py-2 border-b bg-[#4B5150] text-sm text-white"
                        placeholder="Search for a customer..."
                        value={customerSearchTerm}
                        onChange={(e) => setCustomerSearchTerm(e.target.value)}
                      />
                      <ul className="max-h-40 overflow-y-auto">
                        {filterRentalCustomer.map((customer) => {
                          const hasOverdue = customer.bookings?.some(
                            (b) => b.return_status === "Overdue"
                          );
                          return (
                            <li
                              key={customer.customer_id}
                              className="px-3 py-2 cursor-pointer text-white hover:bg-gray-500"
                              onClick={() =>
                                handleSelectCustomer(customer.customer_id)
                              }
                            >
                              {customer.customer_id} (
                              {customer.customer_phone || "Not available"})
                              {hasOverdue && (
                                <span className="ml-2 text-yellow-300">
                                  (Overdue)
                                </span>
                              )}
                            </li>
                          );
                        })}
                        {filterRentalCustomer.length === 0 && (
                          <li className="px-3 py-2 text-gray-500">
                            No customers found
                          </li>
                        )}
                      </ul>
                    </div>
                  )}
                </div>
                {!forceAvailable && (
                  <button
                    className="mt-2 px-3 py-2 bg-white text-gray-700 border border-gray-800 hover:bg-[#F5C725] hover:border-[#F5C725] rounded-md"
                    onClick={addCustomer}
                  >
                    + Add New Customer
                  </button>
                )}
              </div>
              {!forceAvailable && (
                <button
                  onClick={onClearFilter}
                  className="mt-2 px-2 mb-2 w-full py-1 bg-[#F5C725] text-grey rounded-xl hover:bg-[#F5C725]"
                >
                  Clear Filters
                </button>
              )}

              <div className="mb-4 flex items-center bg-[#4B5150] rounded-lg">
                <label
                  htmlFor="pickup"
                  className="text-gray-700 bg-[#F5C725] pl-2 py-3 w-full max-w-[130px] rounded-lg "
                >
                  PICKUP
                </label>
                <DateTimePicker
                  value={pickupDate ? dayjs(pickupDate) : null}
                  onChange={(date) => handleDateChange("pickup", date)}
                  readOnly={isDateFieldDisabled}
                  format="DD/MM/YYYY hh:mm A"
                  placeholderText="DD/MM/YYYY hh:mm A"
                  disablePast
                  className="w-full px-2 py-2 text-gray-300 bg-[#4B5150] rounded-lg border border-gray-700 placeholder-gray-400"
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
                          color: "#e6e4e3",
                        },
                      },
                    },
                  }}
                />
              </div>

              <div className="mb-4 flex items-center bg-[#4B5150] rounded-lg">
                <label
                  htmlFor="return"
                  className="text-gray-700 bg-[#F5C725] pl-2 py-3 w-full max-w-[130px]  rounded-lg"
                >
                  RETURN
                </label>
                <DateTimePicker
                  value={returnDate ? dayjs(returnDate) : null}
                  onChange={(date) => handleDateChange("return", date)}
                  readOnly={isDateFieldDisabled}
                  format="DD/MM/YYYY hh:mm A"
                  placeholderText="DD/MM/YYYY hh:mm A"
                  disablePast
                  minDate={
                    pickupDate ? dayjs(pickupDate).add(1, "minute") : null
                  }
                  className="w-full px-2 py-2 text-gray-300 bg-[#4B5150] rounded-lg border border-gray-700 placeholder-gray-400"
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
                          color: "#e6e4e3",
                        },
                      },
                    },
                  }}
                />
              </div>

              <div className="mb-4 flex items-center bg-[#4B5150] rounded-lg">
                <label
                  htmlFor="return"
                  className="text-gray-700 bg-[#F5C725] pl-2 py-3 w-full max-w-[130px] rounded-lg"
                >
                  ACTUAL RETURN
                </label>
                <DateTimePicker
                  value={actualReturnDate ? dayjs(actualReturnDate) : null}
                  onChange={(date) => handleDateChange("actual_return", date)}
                  readOnly={isDateFieldDisabled}
                  format="DD/MM/YYYY hh:mm A"
                  placeholderText="DD/MM/YYYY hh:mm A"
                  disablePast
                  minDate={returnDate ? dayjs(returnDate) : null}
                  className="w-full px-2 py-2 text-gray-300 bg-[#4B5150] rounded-lg border border-gray-700 placeholder-gray-400"
                  viewRenderers={{
                    hours: renderTimeViewClock,
                    minutes: renderTimeViewClock,
                    seconds: renderTimeViewClock,
                  }}
                  slotProps={{
                    textField: {
                      className: "bg-[#4B5150]",
                      InputProps: {
                        style: {
                          height: "40px",
                          fontSize: "13px",
                          color: "#e6e4e3",
                        },
                      },
                    },
                  }}
                />
              </div>

              {!forceAvailable && (
                <div className="mb-2">
                  <label htmlFor="category" className="block text-gray-700">
                    CATEGORY
                  </label>
                  <div className="relative">
                    <div
                      className="w-full px-3 py-1.5 mt-1 border rounded-lg bg-[#4B5150] text-white text-sm cursor-pointer flex items-center justify-between"
                      onClick={() =>
                        setIsCategoryDropdownOpen(!isCategoryDropdownOpen)
                      }
                    >
                      <span>{selectedCategory || "Select a Category"}</span>
                      {selectedCategory && (
                        <span
                          className="ml-2 p-1 rounded-full bg-gray-600 hover:bg-gray-500 transition duration-200"
                          onClick={clearCategoryFilter}
                        >
                          <MdOutlineClear className="text-white w-4 h-4 cursor-pointer" />
                        </span>
                      )}
                    </div>
                    {isCategoryDropdownOpen && (
                      <div className="absolute w-full mt-1 bg-[#4B5150] border rounded-lg shadow-lg z-10">
                        <input
                          type="text"
                          className="w-full px-3 py-2 border-b bg-[#4B5150] text-sm text-white"
                          placeholder="Search for a category..."
                          value={categorySearchTerm}
                          onChange={(e) =>
                            setCategorySearchTerm(e.target.value)
                          }
                        />
                        <ul className="max-h-40 overflow-y-auto">
                          {filteredCategories.map((category) => (
                            <li
                              key={category.id}
                              className="px-3 py-2 hover:bg-gray-500 cursor-pointer text-white"
                              onClick={() =>
                                handleSelectCategory(category.name)
                              }
                            >
                              {category.name}
                            </li>
                          ))}
                          {filteredCategories.length === 0 && (
                            <li className="px-3 py-2 text-gray-500">
                              No categories found
                            </li>
                          )}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {!forceAvailable && (
                <div className="mb-2">
                  <label htmlFor="brand" className="block text-gray-700">
                    BRAND
                  </label>
                  <div className="relative">
                    <div
                      className="w-full px-3 py-1.5 mt-1 border rounded-lg bg-[#4B5150] text-white text-sm cursor-pointer flex items-center justify-between"
                      onClick={() =>
                        setIsBrandDropdownOpen(!isBrandDropdownOpen)
                      }
                    >
                      <span>{selectedBrands || "Select a Brand"}</span>
                      {selectedBrands && (
                        <span
                          className="ml-2 p-1 rounded-full bg-gray-600 hover:bg-gray-500 transition duration-200"
                          onClick={clearBrandFilter}
                        >
                          <MdOutlineClear className="text-white w-4 h-4 cursor-pointer" />
                        </span>
                      )}
                    </div>
                    {isBrandDropdownOpen && (
                      <div className="absolute w-full mt-1 bg-[#4B5150] border rounded-lg shadow-lg z-10">
                        <input
                          type="text"
                          className="w-full px-3 py-2 border-b bg-[#4B5150] text-sm text-white"
                          placeholder="Search for a brand..."
                          value={brandSearchTerm}
                          onChange={(e) => setBrandSearchTerm(e.target.value)}
                        />
                        <ul className="max-h-40 overflow-y-auto">
                          {filteredBrands.map((brand) => (
                            <li
                              key={brand.id}
                              className="px-3 py-2 hover:bg-gray-500 cursor-pointer text-white"
                              onClick={() => handleSelectBrand(brand.name)}
                            >
                              {brand.name}
                            </li>
                          ))}
                          {filteredBrands.length === 0 && (
                            <li className="px-3 py-2 text-gray-500">
                              No brands found
                            </li>
                          )}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {!forceAvailable && (
                <div className="mb-2">
                  <label htmlFor="warehouse" className="block text-gray-700">
                    WAREHOUSE
                  </label>
                  <div className="relative">
                    <div
                      className="w-full px-3 py-1.5 mt-1 border rounded-lg bg-[#4B5150] text-white text-sm cursor-pointer flex items-center justify-between"
                      onClick={() =>
                        setIsWarehouseDropdownOpen(!isWarehouseDropdownOpen)
                      }
                    >
                      <span>{selectedWarehouse || "Select a Warehouse"}</span>
                      {selectedWarehouse && (
                        <span
                          className="ml-2 p-1 rounded-full bg-gray-600 hover:bg-gray-500 transition duration-200"
                          onClick={clearWarehouseFilter}
                        >
                          <MdOutlineClear className="text-white w-4 h-4 cursor-pointer" />
                        </span>
                      )}
                    </div>
                    {isWarehouseDropdownOpen && (
                      <div className="absolute w-full mt-1 bg-[#4B5150] border rounded-lg shadow-lg z-10">
                        <input
                          type="text"
                          className="w-full px-3 py-2 border-b bg-[#4B5150] text-sm text-white"
                          placeholder="Search for a warehouse..."
                          value={warehouseSearchTerm}
                          onChange={(e) =>
                            setWarehouseSearchTerm(e.target.value)
                          }
                        />
                        <ul className="max-h-40 overflow-y-auto">
                          {filteredWarehouses.map((warehouse) => (
                            <li
                              key={warehouse.id}
                              className="px-3 py-2 hover:bg-gray-500 cursor-pointer text-white"
                              onClick={() =>
                                handleSelectWarehouse(warehouse.warehouse_name)
                              }
                            >
                              {warehouse.warehouse_name}
                            </li>
                          ))}
                          {filteredWarehouses.length === 0 && (
                            <li className="px-3 py-2 text-gray-500">
                              No warehouses found
                            </li>
                          )}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {!forceAvailable &&
                pickupDate &&
                returnDate &&
                actualReturnDate && (
                  <div className="mb-2">
                    <label htmlFor="category" className="block text-gray-700">
                      AVAILABILITY STATUS
                    </label>
                    <div className="relative">
                      <div
                        className="w-full px-3 py-1.5 mt-1 border rounded-lg bg-[#4B5150] text-white text-sm cursor-pointer flex items-center justify-between"
                        onClick={() =>
                          setIsItemStatusDropOpen(!isItemStatusDropOpen)
                        }
                      >
                        <span>
                          {selectedItemAvailStatus || "Filter by Status"}
                        </span>
                        {selectedItemAvailStatus && (
                          <span
                            className="ml-2 p-1 rounded-full bg-gray-600 hover:bg-gray-500 transition duration-200"
                            onClick={clearItemStatus}
                          >
                            <MdOutlineClear className="text-white w-4 h-4 cursor-pointer" />
                          </span>
                        )}
                      </div>
                      {isItemStatusDropOpen && (
                        <div className="absolute w-full mt-1 bg-[#4B5150] border rounded-lg shadow-lg z-10">
                          <ul className="max-h-40 overflow-y-auto">
                            {itemAvailStatusList.map((status, index) => (
                              <li
                                key={index}
                                className="px-3 py-2 hover:bg-gray-500 cursor-pointer text-white"
                                onClick={() => handleItemAvailStaus(status)}
                              >
                                {status}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                )}
            </div>
          )}

          {activeTab === "return" && (
            <div>
              <div className="mb-4">
                <label htmlFor="customer" className="block text-gray-700 mt-4">
                  RENTAL RETURN PROCESS
                </label>
                <div className="relative mt-1">
                  <div
                    className={`bg-[#4B5150] p-2 h-8 rounded-md w-full text-white flex items-center justify-between ${
                      isLoading
                        ? "opacity-50 cursor-not-allowed"
                        : "cursor-pointer"
                    }`}
                    onClick={() =>
                      !isLoading && setIsDropdownOpen(!isDropdownOpen)
                    }
                  >
                    <span>{filterCustomer || "Filter by Customer"}</span>
                    {filterCustomer ? (
                      <span
                        className="ml-2 p-1 rounded-full bg-gray-600 hover:bg-gray-500 transition duration-200"
                        onClick={clearReturnCustomer}
                      >
                        <MdOutlineClear className="text-white w-4 h-4 cursor-pointer" />
                      </span>
                    ) : (
                      <PiCaretUpDownLight fill="text-white" />
                    )}
                  </div>
                  {isDropdownOpen && !forceAvailable && (
                    <div className="absolute w-full mt-1 bg-[#4B5150] border rounded-lg shadow-lg z-10">
                      <input
                        type="text"
                        className="w-full px-3 py-2 border-b bg-[#4B5150] text-sm text-white"
                        placeholder="Search for a customer..."
                        value={customerSearchTermBooking}
                        onChange={(e) =>
                          setCustomerSearchTermBooking(e.target.value)
                        }
                      />
                      <ul className="max-h-40 overflow-y-auto">
                        {filterReturnCustomer.map((customer) => (
                          <li
                            key={customer.customer_id}
                            className="px-3 py-2 hover:bg-gray-500 cursor-pointer text-white"
                            onClick={() =>
                              handleFilterCustomer(customer.customer_id)
                            }
                          >
                            {customer.customer_id} (
                            {customer.customer_phone || "Not available"})
                          </li>
                        ))}
                        {filterReturnCustomer.length === 0 && (
                          <li className="px-3 py-2 text-gray-500">
                            No customers found
                          </li>
                        )}
                      </ul>
                    </div>
                  )}
                </div>
                <div className="relative mt-1">
                  <div
                    className={`bg-[#4B5150] p-2 h-8 rounded-md w-full text-white flex items-center justify-between ${
                      isLoading
                        ? "opacity-50 cursor-not-allowed"
                        : "cursor-pointer"
                    }`}
                    onClick={() =>
                      !isLoading &&
                      setFilterWarehouseDropdownOpen(
                        !isFilterWarehouseDropdownOpen
                      )
                    }
                  >
                    {filterWarehouse || "Filter by Warehouse"}
                    {filterWarehouse ? (
                      <span
                        className="ml-2 p-1 rounded-full bg-gray-600 hover:bg-gray-500 transition duration-200"
                        onClick={clearBookingWarehouseFilter}
                      >
                        <MdOutlineClear className="text-white w-4 h-4 cursor-pointer" />
                      </span>
                    ) : (
                      <PiCaretUpDownLight fill="text-white" />
                    )}
                  </div>
                  {isFilterWarehouseDropdownOpen && (
                    <div className="absolute w-full mt-1 bg-[#4B5150] border rounded-lg shadow-lg z-10">
                      <input
                        type="text"
                        className="w-full px-3 py-2 border-b bg-[#4B5150] text-sm text-white"
                        placeholder="Search for a brand..."
                        value={filterwarehouseSearchTerm}
                        onChange={(e) =>
                          setfilterWarehouseSearchTerm(e.target.value)
                        }
                      />
                      <ul className="max-h-40 overflow-y-auto">
                        {filteredAllWarehouses.map((warehouse) => (
                          <li
                            key={warehouse.warehouse_id}
                            className="px-3 py-2 hover:bg-gray-500 cursor-pointer text-white"
                            onClick={() =>
                              handleFilterWarehouse(warehouse.warehouse_id)
                            }
                          >
                            {warehouse.warehouse_id}
                          </li>
                        ))}
                        {filteredAllWarehouses.length === 0 && (
                          <li className="px-3 py-2 text-gray-500">
                            No Warehouse found
                          </li>
                        )}
                      </ul>
                    </div>
                  )}
                </div>
                <div className="relative mt-1">
                  <div
                    className={`bg-[#4B5150] p-2 h-8 rounded-md w-full text-white flex items-center justify-between ${
                      isLoading
                        ? "opacity-50 cursor-not-allowed"
                        : "cursor-pointer"
                    }`}
                    onClick={() =>
                      !isLoading && setIsDateDropdownOpen(!isDateDropdownOpen)
                    }
                  >
                    <span>{filterDateStatus || "Filter by Status"}</span>
                    {filterDateStatus ? (
                      <span
                        className="ml-2 p-1 rounded-full bg-gray-600 hover:bg-gray-500 transition duration-200"
                        onClick={clearReturnStatus}
                      >
                        <MdOutlineClear className="text-white w-4 h-4 cursor-pointer" />
                      </span>
                    ) : (
                      <PiCaretUpDownLight fill="text-white" />
                    )}
                  </div>

                  {isDateDropdownOpen && (
                    <div className="absolute w-full mt-1 bg-[#4B5150] border rounded-lg shadow-lg z-10">
                      <input
                        type="text"
                        className="w-full px-3 py-2 border-b bg-[#4B5150] text-sm text-white"
                        placeholder="Search for status..."
                        value={dateStatusSearchTerm}
                        onChange={(e) =>
                          setDateStatusSearchTerm(e.target.value)
                        }
                      />
                      <ul className="max-h-40 overflow-y-auto">
                        {filteredDateStatus.map((status, index) => (
                          <div
                            key={index}
                            className="px-3 py-2 hover:bg-gray-500 cursor-pointer text-white"
                            onClick={() => handleFilterDateStatus(status)}
                          >
                            {status}
                          </div>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>



                <div className="relative mt-1">
                  <div
                    className={`bg-[#4B5150] p-2 h-8 rounded-md w-full text-white flex items-center justify-between ${
                      isLoading
                        ? "opacity-50 cursor-not-allowed"
                        : "cursor-pointer"
                    }`}
                    onClick={() =>
                      !isLoading &&
                      setSalesInvoiceStatusDropdownOpen(
                        !isSalesInvoiceStatusDropdownOpen
                      )
                    }
                  >
                    {selectedSalesInvoiceStatus || "Filter by Invoice Status"}
                    {selectedSalesInvoiceStatus ? (
                      <span
                        className="ml-2 p-1 rounded-full bg-gray-600 hover:bg-gray-500 transition duration-200"
                        onClick={clearSalesInvoiceStatus}
                      >
                        <MdOutlineClear className="text-white w-4 h-4 cursor-pointer" />
                      </span>
                    ) : (
                      <PiCaretUpDownLight fill="text-white" />
                    )}
                  </div>
                  {isSalesInvoiceStatusDropdownOpen && (
                    <div className="absolute w-full mt-1 bg-[#4B5150] border rounded-lg shadow-lg z-10">
                      <input
                        type="text"
                        className="w-full px-3 py-2 border-b bg-[#4B5150] text-sm text-white"
                        placeholder="Search invoice status..."
                        value={salesInvoiceStatusSearchTerm}
                        onChange={(e) =>
                          setSalesInvoiceStatusSearchTerm(e.target.value)
                        }
                      />
                      <ul className="max-h-40 overflow-y-auto">
                        {filteredSalesInvoiceStatuses.map((status, index) => (
                          <li
                            key={index}
                            className="px-3 py-2 hover:bg-gray-500 cursor-pointer text-white"
                            onClick={() => handleFilterSalesInvoiceStatus(status)}
                          >
                            {status}
                          </li>
                        ))}
                        {filteredSalesInvoiceStatuses.length === 0 && (
                          <li className="px-3 py-2 text-gray-500">
                            No invoice status found
                          </li>
                        )}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Security Document Status Filter */}
                <div className="relative mt-1">
                  <div
                    className={`bg-[#4B5150] p-2 h-8 rounded-md w-full text-white flex items-center justify-between ${
                      isLoading
                        ? "opacity-50 cursor-not-allowed"
                        : "cursor-pointer"
                    }`}
                    onClick={() =>
                      !isLoading &&
                      setIsSecurityDocStatusDropOpen(
                        !isSecurityDocStatusDropOpen
                      )
                    }
                  >
                    <span>
                      {selectedSecurityDocStatus ||
                        "Filter by Security Document Status"}
                    </span>
                    {selectedSecurityDocStatus ? (
                      <span
                        className="ml-2 p-1 rounded-full bg-gray-600 hover:bg-gray-500 transition duration-200"
                        onClick={clearSecurityDocStatus}
                      >
                        <MdOutlineClear className="text-white w-4 h-4 cursor-pointer" />
                      </span>
                    ) : (
                      <PiCaretUpDownLight fill="text-white" />
                    )}
                  </div>
                  {isSecurityDocStatusDropOpen && (
                    <div className="absolute w-full mt-1 bg-[#4B5150] border rounded-lg shadow-lg z-10">
                      <input
                        type="text"
                        className="w-full px-3 py-2 border-b bg-[#4B5150] text-sm text-white"
                        placeholder="Search document status..."
                        value={securityDocStatusSearchTerm}
                        onChange={(e) =>
                          setSecurityDocStatusSearchTerm(e.target.value)
                        }
                      />
                      <ul className="max-h-40 overflow-y-auto">
                        {filteredSecurityDocStatuses.map((status, index) => (
                          <li
                            key={index}
                            className="px-3 py-2 hover:bg-gray-500 cursor-pointer text-white"
                            onClick={() =>
                              handleFilterSecurityDocStatus(status)
                            }
                          >
                            {status}
                          </li>
                        ))}
                        {filteredSecurityDocStatuses.length === 0 && (
                          <li className="px-3 py-2 text-gray-500">
                            No document status found
                          </li>
                        )}
                      </ul>
                    </div>
                  )}
                </div>

              </div>
              <button
                onClick={onClearFilter}
                className="mt-2 px-2 mb-2 w-full py-1 bg-[#F5C725] text-grey rounded-xl hover:bg-[#F5C725]"
              >
                Clear Filters
              </button>

              <div className="mb-4 flex items-center bg-[#4B5150] rounded-lg">
                <label
                  htmlFor="pickup"
                  className="text-gray-700 bg-[#F5C725] px-4 py-3 w-full max-w-[140px] rounded-lg "
                >
                  FROM DATE
                </label>
                <DateTimePicker
                  value={extendpickupDate || null}
                  onChange={handlePickupDateChange}
                  format="DD/MM/YYYY hh:mm A"
                  placeholderText="DD/MM/YYYY hh:mm A"
                  disabled={isLoading}
                  className="w-full px-2 py-2 text-gray-300 bg-[#4B5150] rounded-lg border border-gray-700 placeholder-gray-400"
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
                          color: "#e6e4e3",
                        },
                      },
                    },
                  }}
                />
              </div>

              <div className="mb-4 flex items-center bg-[#4B5150] rounded-lg">
                <label
                  htmlFor="return"
                  className="text-gray-700 bg-[#F5C725] px-4 py-3 w-full max-w-[140px] rounded-lg "
                >
                  TO DATE
                </label>
                <DateTimePicker
                  value={extendreturnDate || null}
                  onChange={handleReturnDateChange}
                  format="DD/MM/YYYY hh:mm A"
                  placeholderText="DD/MM/YYYY hh:mm A"
                  disabled={isLoading}
                  className="w-full px-2 py-2 text-gray-300 bg-[#4B5150] rounded-lg border border-gray-700 placeholder-gray-400"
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
                          color: "#e6e4e3",
                        },
                      },
                    },
                  }}
                />
              </div>
            </div>
          )}
        </div>
      </LocalizationProvider>
    </div>
  );
};

export default SideNav;