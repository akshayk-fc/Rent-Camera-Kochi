import React, { useState, useEffect } from "react";
import { FrappeProvider } from "frappe-react-sdk";
import SideNav from "./component/Sidenav/SideNav";
import CameraList from "./component/CameraList/CameraList";
import CardList from "./component/CardList";
import Header from "./component/Header/Header";
import RentalCart from "./component/RentalCart/RentalCart";
import Toast from "./component/ToastAlerts/Toast.jsx";
import dayjs from "dayjs";
import { VITE_AUTHENTICATION } from "../../constants.js";
import axios from "axios";

import {
  getCustomerDraftQuotations,
  createQuotation,
  getCameraList,
  getItemAvailability,
  searchItems,
  getItemWarehouse,
  getProductBundleList,
} from "./services/api.jsx";

function App() {
  const [selectedBrands, setSelectedBrands] = useState("");
  const [filterWarehouse, setFilterWarehouse] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedWarehouse, setSelectedWarehouse] = useState("");
  const [selectedItemAvailStatus, setSelectedItemAvailStatus] = useState("");
  const [activeComponent, setActiveComponent] = useState("cameraList");
  const [isComponentSidenavVisible, setIsComponentSidenavVisible] =
    useState(true);
  const [totalAmountCart, settotalAmountCart] = useState([]);
  const [mainCartItems, setMainCartItems] = useState([]);
  const [cartItems, setCartItems] = useState([]);
  const [pickupDate, setPickupDate] = useState(null);
  const [returnDate, setReturnDate] = useState(null);
  const [actual_returnDate, setActual_ReturnDate] = useState(null);
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [quantities, setQuantities] = useState({});
  const [quotationNames, setQuotationNames] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(12);
  const [totalPages, setTotalPages] = useState(0);
  const [pageNumbers, setPageNumbers] = useState({});
  const [activeTab, setActiveTab] = useState("rental");
  const [rentalItemsForCameraList, setRentalItemsForCameraList] = useState([]);
  const [isDateFieldDisabled, setDateFieldDisabled] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isDateDropdownOpen, setIsDateDropdownOpen] = useState(false);
  const [isItemStatusDropOpen, setIsItemStatusDropOpen] = useState(false);
  const [selectedPriceList, setSelectedPriceList] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cameras, setCameras] = useState([]);
  const [error, setError] = useState(null);
  const [forceAvailable, setForceAvailable] = useState(false);
  const [financialData, setFinancialData] = useState([]);
  const [bookingEntryName, setBookingEntryName] = useState([]);
  const [salesAvailable, setSalesAvailable] = useState(false);
  const [filterCustomer, setFilterCustomer] = useState(null);
  const [filterDateStatus, setFilterDateStatus] = useState(null);
  const [allBookingData, setAllBookingData] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPageBooking, setCurrentPageBooking] = useState(1);
  const [itemsState, setItemsState] = useState([]);
  const [extendpickupDate, setExtendPickupDate] = useState(null);
  const [extendreturnDate, setExtendReturnDate] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [defaultPriceList, setDefaultPriceList] = useState(null);
  const [isUserWarehouse, setIsUserWarehouse] = useState(false);
  const [isSortActive, setIsSortActive] = useState(false);
  const [sortOption, setSortOption] = useState(null);
  const [user, setUser] = useState(null);
  const [userImage, setUserImage] = useState(null);


  useEffect(() => {
    const checkLogin = async () => {
      try {
        const res = await axios.get(`${VITE_AUTHENTICATION}/api/method/frappe.auth.get_logged_user`, {
          withCredentials: true,
        });

        if (res.data.message && res.data.message !== "Guest") {
          const userId = res.data.message;

          const userInfo = await axios.get(`${VITE_AUTHENTICATION}/api/resource/User/${userId}`, {
            withCredentials: true,
          });

          setUser(userInfo.data.data);
          setUserImage(userInfo.data.data?.user_image || null);
        } else {
          window.location.href = `${VITE_AUTHENTICATION}/login`;
        }
      } catch (error) {
        console.error("Error checking login:", error);
        window.location.href = `${VITE_AUTHENTICATION}/login`;
      }
    };

    checkLogin();
  }, []);

  const addToast = (text, type) => {
    setToasts((prev) => [...prev, { text, type }]);
    setTimeout(() => removeToast(0), 3000);
  };

  const removeToast = (index) => {
    setToasts((prev) => prev.filter((_, i) => i !== index));
  };

  const getCSRFToken = () => {
    return window.csrf_token;
  };

  const formatDate = (date) => {
    if (!date) return null;
    const nativeDate = dayjs.isDayjs(date) ? date.toDate() : new Date(date);

    const year = nativeDate.getFullYear();
    const month = String(nativeDate.getMonth() + 1).padStart(2, "0");
    const day = String(nativeDate.getDate()).padStart(2, "0");
    const hours = String(nativeDate.getHours()).padStart(2, "0");
    const minutes = String(nativeDate.getMinutes()).padStart(2, "0");
    const seconds = String(nativeDate.getSeconds()).padStart(2, "0");

    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  };

  const findMatchingQuantity = (itemId, quantities) => {
    const matchingKey = Object.keys(quantities).find(
      (key) => key.toLowerCase() === itemId.toLowerCase()
    );
    return matchingKey
      ? quantities[matchingKey]
      : { quantity: 0, totalRate: 0 };
  };

  const createQuotationHandler = async (items) => {
    const bookingDetails = items.map((item) => {
      const cameraData = findMatchingQuantity(item.id, quantities);
      const { quantity, totalRate } = cameraData;

      return {
        rental_item_id: item.id,
        item_name: item.id,
        pricelist_name: item.price_list,
        price: item.price,
        quantity: quantity,
        amount: totalRate,
        selected_subitems:
          item.bundleItems?.map((bundleItem) => ({
            item_code: bundleItem.bundle_item_code,
            quantity: quantity,
            stock_quantity: bundleItem.stock_quantity || 0,
          })) || [],
      };
    });

    const customPickupDate = formatDate(pickupDate);
    const customToDate = formatDate(returnDate);
    const customActualReturnDate = formatDate(actual_returnDate);

    const totalQuantity = items.reduce((acc, item) => {
      const cameraData = findMatchingQuantity(item.id, quantities);
      return acc + (cameraData.quantity || 0);
    }, 0);

    try {
      const csrfToken = getCSRFToken();
      const quotationResponse = await createQuotation(
        selectedCustomer,
        bookingDetails,
        totalQuantity,
        customPickupDate,
        customToDate,
        customActualReturnDate,
        csrfToken
      );

      if (quotationResponse) {
        setQuotationNames((prevQuotationNames) => [
          ...prevQuotationNames,
          quotationResponse.quotation_name,
        ]);
        addToast("Item added to cart successfully", "success");

        settotalAmountCart((prevItems) => [
          ...prevItems,
          { total: quotationResponse.total },
          // { tax: quotationResponse.tax },
        ]);
      }
    } catch (error) {
      if (error.response) {
        // console.error("Backend Response Error:", error.response);
        addToast("Backend Response Error:", error.response, "error");

        const backendError = error.response.data;
        alert(
          `Backend error: ${
            typeof backendError === "object"
              ? JSON.stringify(backendError, null, 2)
              : backendError
          }`
        );
      } else if (error.request) {
        // console.error("Request Error:", error.request);
        addToast(
          "No response received from the server. Please check your network connection.",
          "error"
        );
      }
    }
  };

  const handlePageChange = (newPage, priceListId) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPageNumbers((prev) => ({
        ...prev,
        [priceListId]: newPage,
      }));
      setCurrentPage(newPage);
    }
  };

  useEffect(() => {
    if (mainCartItems.length > 0 || forceAvailable) {
      setDateFieldDisabled(true);
    } else if (mainCartItems.length === 0) {
      setDateFieldDisabled(false);
    }
  }, [mainCartItems, forceAvailable]);

  const toggleComponentSidenav = () => {
    setIsComponentSidenavVisible((prevState) => !prevState);
  };

  useEffect(() => {
    const savedTab = localStorage.getItem("activeTab");
    if (savedTab) {
      setActiveTab(savedTab);
      setActiveComponent(savedTab === "return" ? "cardList" : "cameraList");
    }
  }, []);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setActiveComponent(tab === "return" ? "cardList" : "cameraList");
    localStorage.setItem("activeTab", tab);
  };

  const handleRedirectToCameraList = (
    bookingEntryId,
    rentalItems,
    customerData,
    actualToDate,
    toDate
  ) => {
    setActiveComponent("cameraList");
    setActiveTab("rental");
    setRentalItemsForCameraList(rentalItems);

    const validatedActualToDate =
      actualToDate && dayjs(actualToDate)
        ? dayjs(actualToDate).format("MM/DD/YYYY hh:mm A")
        : null;
    const validatedToDate =
      toDate && dayjs(toDate)
        ? dayjs(toDate).format("MM/DD/YYYY hh:mm A")
        : null;

    setBookingEntryName(bookingEntryId);
    setPickupDate(validatedActualToDate);
    setReturnDate(validatedToDate);
    setActual_ReturnDate(validatedToDate);
    setSelectedCustomer(customerData);
    setDateFieldDisabled(true);
    setForceAvailable(true);
    setSalesAvailable(true);
  };

  const fetchData = async (query = searchQuery) => {
    setLoading(true);
    try {
      const filters = {};

      if (selectedCategory) {
        filters.category_id = selectedCategory;
      }
      if (selectedBrands) {
        filters.brand_id = selectedBrands;
      }

      if (selectedWarehouse) {
        filters.warehouse = selectedWarehouse;
      }

      if (selectedPriceList) filters.price_list_id = selectedPriceList;

      if (query) {
        filters.item_name = query;
      }

      if (sortOption) {
        filters.sort_price = sortOption;
      }

      if (pickupDate) {
        filters.start_datetime = formatDate(pickupDate);
      }

      if (returnDate) {
        filters.end_datetime = formatDate(returnDate)
      } else if (actual_returnDate) {
        filters.end_datetime = formatDate(actual_returnDate)
      }

      if (selectedItemAvailStatus) {
        filters.status = selectedItemAvailStatus
      }

      let cameraListData = { items: [] };

      if (forceAvailable) {
        const response = await searchItems(query, selectedPriceList);
        cameraListData.items = response;
      } else {
        cameraListData = await getCameraList({
          ...filters,
          page: currentPage,
          page_size: pageSize,
        });
      }

      const filteredItems = rentalItemsForCameraList.length
        ? cameraListData.items.filter((item) =>
            rentalItemsForCameraList.some(
              (rentalItem) => rentalItem.rental_item_id === item.item_id
            )
          )
        : cameraListData.items;

      let availabilityMap = {};

      if (!forceAvailable && pickupDate && actual_returnDate) {
        const formattedPickupDate = formatDate(pickupDate);
        const formattedReturnDate = formatDate(actual_returnDate);
        const availabilityData = await getItemAvailability(
          formattedPickupDate,
          formattedReturnDate
        );
        availabilityMap = availabilityData.reduce((acc, item) => {
          acc[item.item_id] = item.status;
          return acc;
        }, {});
      }

      const formattedData = filteredItems.map((item) => ({
        id: item.item_id || item.name,
        brand: item.brand_name || item.brand,
        name: item.item_name || item.name,
        status:
          pickupDate && actual_returnDate
            ? availabilityMap[item.item_name] || "Available"
            : "Available",
        price: item.price || 0,
        price_list: item.price_list_name || "N/A",
        image: item.item_image || "",
        description: item.item_description || "No description available",
        warehouses: item.warehouse_name,
        stock_quantity: item.stock_qty
      }));

      setCameras(formattedData);

      setTotalPages(
        forceAvailable
          ? 0
          : cameraListData.pagination
          ? cameraListData.pagination.total_pages
          : 0
      );
    } catch (err) {
      setError(err.message || "Failed to fetch data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [
    rentalItemsForCameraList,
    selectedCategory,
    selectedBrands,
    selectedWarehouse,
    selectedPriceList,
    currentPage,
    pickupDate,
    returnDate,
    actual_returnDate,
    sortOption,
    selectedItemAvailStatus
  ]);

  const handleSearchChange = (event) => {
    setSearchQuery(event.target.value);
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter") {
      fetchData(searchQuery);
      setCurrentPage(1);
    }
  };

  const handleSearchClick = () => {
    fetchData(searchQuery);
    setCurrentPage(1);
  };

  const closeModal = () => {
    setIsCartOpen(false);
  };

  const handleContinueToCheckout = () => {
    if (cartItems.length > 0) {
      createQuotationHandler(cartItems);
      setMainCartItems((prevItems) => [...prevItems, ...cartItems]);
      closeModal();
      setCartItems([]);
    }
  };

  const handleDateChange = (type, date) => {
    if (type === "pickup") {
      if (returnDate && date > returnDate) {
        addToast("Pickup date cannot be after return date.", "error");
        return;
      }

      setPickupDate(date);
    } else if (type === "return") {
      if (pickupDate && date < pickupDate) {
        addToast("Return date cannot be before pickup date.", "error");
        return;
      }

      setReturnDate(date);
      setActual_ReturnDate(date);
    } else if (type === "actual_return") {
      if (returnDate && date < returnDate) {
        addToast("Actual return date cannot be before return date.", "error");
        return;
      }
      setActual_ReturnDate(date);
    }
  };

  const isMoreThanOneDay = () => {
    if (!pickupDate || !returnDate) return false;
    const pickup = dayjs(pickupDate);
    const returnD = dayjs(returnDate);

    const diffDays = returnD.diff(pickup, "day");
    const diffHours = returnD.diff(pickup, "hour") % 24;
    const diffMinutes = returnD.diff(pickup, "minute") % 60;
    return (
      diffDays > 1 || (diffDays === 1 && (diffHours > 0 || diffMinutes > 0))
    );
  };

  const getDefaultPriceList = () => {
    if (!pickupDate || !returnDate) return null;

    const pickup = dayjs(pickupDate);
    const returnD = dayjs(returnDate);

    const diffHours = returnD.diff(pickup, "hour");

    if (diffHours <= 4) {
      return "Hourly";
    } else if (diffHours <= 8) {
      return "Half Day";
    } else {
      return "Daily";
    }
  };

  useEffect(() => {
    const fetchQuotations = async () => {
      try {
        const response = await getCustomerDraftQuotations(selectedCustomer);
        if (response.message && response.message.quotations) {
          const quotations = response.message.quotations;

          const quotationNames = quotations.map((quotation) => quotation.name);
          setQuotationNames(quotationNames);

          const formattedData = quotations.flatMap((quotation) =>
            quotation.custom_rental_items.map((item) => ({
              ...item,
              total: quotation.total,
              transaction_date: quotation.transaction_date,
            }))
          );
          setMainCartItems(formattedData);

          if (formattedData.length > 0) {
            setPickupDate(quotations[0].custom_rental_from_date);
            setReturnDate(quotations[0].custom_rental_to_date);
            setActual_ReturnDate(quotations[0].custom_actual_to_date);
          }
        }
      } catch (error) {
        // console.error("Error fetching quotations:", error);
        addToast("Error fetching quotations:", error, "error");
      }
    };

    if (selectedCustomer) {
      fetchQuotations();
    }
  }, [selectedCustomer]);

  const handleClearFilter = () => {
    if (mainCartItems.length > 0) {
      addToast(
        "Cannot clear Pickup, Return, and Actual Return fields because items exist in the cart.",
        "error"
      );
    } else {
      setPickupDate(null);
      setReturnDate(null);
      setActual_ReturnDate(null);
      setQuantities(0);
    }
    setSelectedCategory("");
    setSelectedBrands("");
    setFilterCustomer(null);
    setFilterCustomer("");
    setFilterWarehouse("");
    setFinancialData(allBookingData);
    setExtendPickupDate(null);
    setExtendReturnDate(null);
    setFilterDateStatus(null);
    setSelectedItemAvailStatus("");
    setSortOption(null);
    if (!isUserWarehouse) {
      setSelectedWarehouse("");
    }
  };

  return (
    <div className="App">
      <FrappeProvider>
        <div className="App grid gap-2 grid-rows-[auto,1fr] min-h-screen font-barlow">
          <div className="w-full mb-2">
            <Header
              onButtonClick={toggleComponentSidenav}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              handleKeyDown={handleKeyDown}
              handleSearchClick={handleSearchClick}
              handleSearchChange={handleSearchChange}
              userImage={userImage}
              user={user}
            />
          </div>

          <div className="grid w-full relative grid-cols-12 gap-2">
            <div className="col-span-12 sm:col-span-3">
              {isComponentSidenavVisible && (
                <SideNav
                  onTabChange={handleTabChange}
                  selectedCategory={selectedCategory}
                  setSelectedCategory={setSelectedCategory}
                  selectedBrands={selectedBrands}
                  setSelectedBrands={setSelectedBrands}
                  onDateChange={handleDateChange}
                  selectedCustomer={selectedCustomer}
                  setSelectedCustomer={setSelectedCustomer}
                  pickupDate={pickupDate}
                  returnDate={returnDate}
                  actualReturnDate={actual_returnDate}
                  onClearFilter={handleClearFilter}
                  activeTab={activeTab}
                  setActiveTab={setActiveTab}
                  isDateFieldDisabled={isDateFieldDisabled}
                  isDropdownOpen={isDropdownOpen}
                  setIsDropdownOpen={setIsDropdownOpen}
                  forceAvailable={forceAvailable}
                  filterCustomer={filterCustomer}
                  setFilterCustomer={setFilterCustomer}
                  allBookingData={allBookingData}
                  setFinancialData={setFinancialData}
                  setFilterWarehouse={setFilterWarehouse}
                  filterWarehouse={filterWarehouse}
                  setCurrentPageBooking={setCurrentPageBooking}
                  setSelectedWarehouse={setSelectedWarehouse}
                  selectedWarehouse={selectedWarehouse}
                  setCurrentPage={setCurrentPage}
                  extendpickupDate={extendpickupDate}
                  extendreturnDate={extendreturnDate}
                  setExtendPickupDate={setExtendPickupDate}
                  setExtendReturnDate={setExtendReturnDate}
                  isLoading={isLoading}
                  addToast={addToast}
                  setIsUserWarehouse={setIsUserWarehouse}
                  isUserWarehouse={isUserWarehouse}
                  setMainCartItems={setMainCartItems}
                  setIsDateDropdownOpen={setIsDateDropdownOpen}
                  filterDateStatus={filterDateStatus}
                  isDateDropdownOpen={isDateDropdownOpen}
                  setFilterDateStatus={setFilterDateStatus}
                  selectedItemAvailStatus={selectedItemAvailStatus}
                  setSelectedItemAvailStatus={setSelectedItemAvailStatus}
                  setIsItemStatusDropOpen={setIsItemStatusDropOpen}
                  isItemStatusDropOpen={isItemStatusDropOpen}
                />
              )}
            </div>

            <div
              className={`${
                activeComponent === "cameraList"
                  ? "col-span-12 sm:col-span-6"
                  : "col-span-12 sm:col-span-9"
              }`}
            >
              {activeComponent === "cameraList" ? (
                <CameraList
                  setMainCartItems={setMainCartItems}
                  mainCartItems={mainCartItems}
                  onContinueToCheckout={handleContinueToCheckout}
                  cartItems={cartItems}
                  setCartItems={setCartItems}
                  pickupDate={pickupDate}
                  returnDate={returnDate}
                  actual_returnDate={actual_returnDate}
                  selectedCustomer={selectedCustomer}
                  quantities={quantities}
                  setQuantities={setQuantities}
                  createQuotationHandler={createQuotationHandler}
                  setIsCartOpen={setIsCartOpen}
                  isCartOpen={isCartOpen}
                  addToast={addToast}
                  currentPage={currentPage}
                  setCurrentPage={setCurrentPage}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                  pageNumbers={pageNumbers}
                  formatDate={formatDate}
                  selectedPriceList={selectedPriceList}
                  setSelectedPriceList={setSelectedPriceList}
                  loading={loading}
                  error={error}
                  cameras={cameras}
                  forceAvailable={forceAvailable}
                  findMatchingQuantity={findMatchingQuantity}
                  isMoreThanOneDay={isMoreThanOneDay}
                  getDefaultPriceList={getDefaultPriceList}
                  setDefaultPriceList={setDefaultPriceList}
                  itemsState={itemsState}
                  setItemsState={setItemsState}
                  fetchData={fetchData}
                  isSortActive={isSortActive}
                  setIsSortActive={setIsSortActive}
                  sortOption={sortOption}
                  setSortOption={setSortOption}
                />
              ) : (
                <CardList
                  addToast={addToast}
                  onRedirectToCameraList={handleRedirectToCameraList}
                  financialData={financialData}
                  setFinancialData={setFinancialData}
                  setAllBookingData={setAllBookingData}
                  allBookingData={allBookingData}
                  setFilterCustomer={setFilterCustomer}
                  setIsDropdownOpen={setIsDropdownOpen}
                  currentPage={currentPageBooking}
                  setCurrentPage={setCurrentPageBooking}
                  extendpickupDate={extendpickupDate}
                  extendreturnDate={extendreturnDate}
                  isLoading={isLoading}
                  setIsLoading={setIsLoading}
                  formatDate={formatDate}
                  fetchData={fetchData}
                />
              )}
            </div>

            {/* Rental Cart */}
            {activeComponent === "cameraList" && (
              <div className="col-span-12 sm:col-span-3">
                <RentalCart
                  mainCartItems={mainCartItems}
                  setMainCartItems={setMainCartItems}
                  selectedCustomer={selectedCustomer}
                  quotationNames={quotationNames}
                  toasts={toasts}
                  addToast={addToast}
                  removeToast={removeToast}
                  totalAmountCart={totalAmountCart}
                  settotalAmountCart={settotalAmountCart}
                  financialData={financialData}
                  exbookingEntryName={bookingEntryName}
                  salesAvailable={salesAvailable}
                  setQuotationNames={setQuotationNames}
                />
              </div>
            )}
          </div>
          <Toast messages={toasts} removeToast={removeToast} />
        </div>
      </FrappeProvider>
    </div>
  );
}

export default App;
