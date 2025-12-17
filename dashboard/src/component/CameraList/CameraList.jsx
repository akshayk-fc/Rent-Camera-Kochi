import Rentlist from "../RentList.jsx";
import { HiViewList } from "react-icons/hi";
import { useState, useEffect } from "react";
import { IoIosArrowDown } from "react-icons/io";
import { LuShoppingCart } from "react-icons/lu";
import { FaPlus, FaMinus } from "react-icons/fa";
import CartModal from "../CartModal/CartModal.jsx";
import { BsArrowDownUp, BsGrid3X3Gap } from "react-icons/bs";
import CameraDetails from "../CameraDetails/CameraDetails.jsx";
import Pagination from "../Pagination/Pagination.jsx";
import ConfirmCheckoutModal from "../ConfirmationModal/ConfirmCheckoutModal.jsx";
import dayjs from "dayjs";

import {
  getPriceLists,
  getProductBundleList,
  getPriceListQty,
  gettQtyReturn,
  getReservedBookingEntryData,
  getCustomerDraftQuotations,
} from "../../services/api.jsx";
import CancelBookingModal from "../ConfirmationModal/CancelBookingModal.jsx";

const CameraList = ({
  stockQuantities,
  setStockQuantities,
  setMainCartItems,
  mainCartItems,
  onContinueToCheckout,
  cartModalItems,
  cartItems,
  setCartItems,
  pickupDate,
  returnDate,
  actual_returnDate,
  selectedCustomer,
  quantities,
  setQuantities,
  createQuotationHandler,
  setIsCartOpen,
  isCartOpen,
  addToast,
  currentPage,
  totalPages,
  pageNumbers,
  onPageChange,
  setCurrentPage,
  formatDate,
  fetchData,
  selectedPriceList,
  setSelectedPriceList,
  loading,
  error,
  cameras,
  forceAvailable,
  setDefaultPriceList,
  itemsState,
  setItemsState,
  isSortActive,
  setIsSortActive,
  sortOption,
  setSortOption,
}) => {
  const [activeTab, setActiveTab] = useState("grid");
  const [priceLists, setPriceLists] = useState([]);
  const [showRentOptions, setShowRentOptions] = useState(false);
  const [selectedCamera, setSelectedCamera] = useState(null);
  const [hasProductBundle, setHasProductBundle] = useState(false);
  const [confirmModal, setConfirmModal] = useState(false);
  const [reservedItemsModal, setReservedItemsModal] = useState(false);
  const [reservedData, setReservedData] = useState([]);
  const [loadingReservedData, setLoadingReservedData] = useState(false);
  const [selectedItemName, setSelectedItemName] = useState("");
  const [hideAddToCartButton, setHideAddToCartButton] = useState(false);
  const [loadingQuantities, setLoadingQuantities] = useState(false);

  useEffect(() => {
    const initialStockQty = {};
    cameras.forEach((camera) => {
      if (camera.custom_is_bulk_item === 1) {
        initialStockQty[camera.id] = camera.stock_qty || camera.stock_quantity;
      }
    });
    setStockQuantities(initialStockQty);
  }, [cameras]);

  const handleStockQuantityChange = (cameraId, delta) => {
    setStockQuantities((prev) => {
      const currentStock = prev[cameraId];
      const camera = cameras.find((c) => c.id === cameraId);
      const maxStock = camera?.stock_quantity || 1;

      const current = currentStock !== undefined ? currentStock : maxStock;
      const newStock = Math.max(1, Math.min(maxStock, current + delta));

      return {
        ...prev,
        [cameraId]: newStock,
      };
    });
  };

  useEffect(() => {
    const fetchPriceLists = async () => {
      try {
        const data = await getPriceLists();
        const enabledPriceLists = data.filter(
          (priceList) => priceList.enabled === 1
        );
        setPriceLists(enabledPriceLists);

        // Try to find a price list with custom_valid_hour === 24
        const valid24 = enabledPriceLists.find(
          (priceList) => priceList.custom_valid_hour === 24
        );

        if (valid24) {
          setSelectedPriceList(valid24.price_list_name);
        } else if (enabledPriceLists.length > 0) {
          setSelectedPriceList(enabledPriceLists[0].price_list_name);
        }
      } catch (err) {
        console.error("Error fetching price lists:", err);
      }
    };

    fetchPriceLists();
  }, []);

  const getDefaultPriceList = () => {
    if (!pickupDate || !returnDate || priceLists.length === 0) return null;

    const pickup = dayjs(pickupDate);
    const returnD = dayjs(returnDate);
    const diffHours = returnD.diff(pickup, "hour");

    const sorted = [...priceLists].sort(
      (a, b) => b.custom_valid_hour - a.custom_valid_hour
    );

    for (let priceList of sorted) {
      if (diffHours >= priceList.custom_valid_hour) {
        return priceList.price_list_name;
      }
    }

    return sorted[sorted.length - 1]?.price_list_name || null;
  };

  useEffect(() => {
    const defaultPrice = getDefaultPriceList();
    if (defaultPrice) {
      setDefaultPriceList(defaultPrice);
      setSelectedPriceList(defaultPrice);
    }
  }, [pickupDate, returnDate, priceLists]);

  const handlePriceListChange = (priceList) => {
    setSelectedPriceList(priceList);
    const pageForPriceList = pageNumbers[priceList] || 1;
    setCurrentPage(pageForPriceList);
  };

  const toggleSort = () => setIsSortActive(!isSortActive);

  const openModal = async (camera) => {
    if (camera.status.toLowerCase() === "reserved") {
      setSelectedItemName(camera.name);
      setConfirmModal(true);
      return;
    }

    if (camera.status.toLowerCase() === "rented") {
      addToast("This item is already rented by another customer.", "error");
      return;
    }

    const cameraData = quantities[camera.id] || { quantity: 0, totalRate: 0 };
    const { quantity, totalRate } = cameraData;

    if (
      pickupDate &&
      returnDate &&
      new Date(pickupDate).getTime() === new Date(returnDate).getTime()
    ) {
      addToast(
        "Return date and time must be later than Pickup date and time.",
        "error"
      );
      return;
    }
    if (!selectedCustomer) {
      addToast("Please select a customer before adding to the cart.", "error");
      return;
    }

    if (!quantity || quantity <= 0) {
      addToast(
        "Please choose pickup date and return date before adding to the cart.",
        "error"
      );
      return;
    }

    if (!actual_returnDate) {
      addToast(
        "Please choose actual return date before adding to the cart.",
        "error"
      );
      return;
    }

    if (new Date(actual_returnDate) < new Date(returnDate)) {
      addToast("Actual return date cannot be before return date.", "error");
    }

    try {
      const response = await getProductBundleList();
      const productBundles = response.message;

      const bundleData = productBundles.find(
        (bundle) => bundle.new_item_code === camera.id
      );

      const bundleExistsInCart = mainCartItems.some(
        (item) => item.id === camera.id && item.price_list === camera.price_list
      );

      if (bundleExistsInCart) {
        setHasProductBundle(false);
        addToast("This item already exists in your cart.", "error");
        return;
      }

      const draftQuotationsResponse = await getCustomerDraftQuotations(
        selectedCustomer
      );

      const existingQuotationItems =
        draftQuotationsResponse.message?.quotations?.flatMap((quotation) =>
          quotation.custom_rental_items.map((item) => item.item_name)
        ) || [];

      const itemExistsInDraftQuotations = existingQuotationItems.includes(
        camera.id
      );

      if (itemExistsInDraftQuotations) {
        addToast("This item already exists in your cart.", "error");
        return;
      } else if (bundleData) {
        setSelectedCamera({ ...camera, bundleData });
        setHasProductBundle(true);
      } else {
        setHasProductBundle(false);

        const newItem = {
          id: camera.id,
          name: camera.name,
          brand: camera.brand,
          price: camera.price,
          image: camera.image,
          price_list: camera.price_list,
          quantity: quantity,
          amount: totalRate,
          item_name: camera.id,
          custom_is_bulk_item: camera.custom_is_bulk_item,
          stock_quantity: camera.stock_quantity,
        };
        const itemExists = mainCartItems.some(
          (item) =>
            item.id === newItem.id && item.price_list === newItem.price_list
        );

        if (itemExists || itemExistsInDraftQuotations) {
          addToast("This item already exist in your cart", "error");
        } else {
          setMainCartItems((prevArray) => [...prevArray, newItem]);
          createQuotationHandler([newItem]);
        }
      }
    } catch (error) {
      console.error("Error fetching product bundle data:", error);
    }
  };

  const createQuotationForAllCameras = (cameraList) => {
    if (!selectedCustomer) {
      addToast("Please select a customer before adding to the cart.", "error");
      return;
    }

    if (!cameraList || cameraList.length === 0) {
      addToast("No items available to create quotations.", "error");
      return;
    }

    const validatedItems = cameraList.map((camera) => {
      const cameraData = quantities[camera.id] || { quantity: 0, totalRate: 0 };
      const { quantity, totalRate } = cameraData;

      if (!quantity || quantity <= 0) {
        addToast(
          `Please choose pickup and return dates for ${camera.name} before adding to the cart.`,
          "error"
        );
        return null;
      }

      return {
        id: camera.id,
        name: camera.name,
        brand: camera.brand,
        price: camera.price,
        image: camera.image,
        price_list: camera.price_list,
        quantity: quantity,
        amount: totalRate,
        item_name: camera.id,
        bundleItems: camera.bundleItems || [],
      };
    });

    const filteredItems = validatedItems.filter(Boolean);

    setMainCartItems((prevItems) => {
      const updatedCart = [...prevItems];

      filteredItems.forEach((item) => {
        const existingItem = updatedCart.find(
          (cartItem) =>
            cartItem.id === item.id && cartItem.price_list === item.price_list
        );

        if (existingItem) {
          existingItem.quantity += item.quantity;
          existingItem.amount += item.amount;
        } else {
          updatedCart.push(item);
        }
      });

      return updatedCart;
    });

    createQuotationHandler(filteredItems);
    setHideAddToCartButton(true);

    addToast(
      "Quotations created and items added to the cart successfully!",
      "success"
    );
  };

  const handleConfirm = async () => {
    setLoadingReservedData(true);
    setReservedItemsModal(true);
    setConfirmModal(false);

    const formattedPickupDate = formatDate(pickupDate);
    const formattedReturnDate = formatDate(actual_returnDate);

    try {
      const reservedData = await getReservedBookingEntryData(
        Array.isArray(selectedItemName) ? selectedItemName : [selectedItemName],
        formattedPickupDate,
        formattedReturnDate
      );

      if (reservedData) {
        setReservedData(reservedData);
      }
    } catch (error) {
      addToast(
        error.message || "An error occurred while fetching reserved data.",
        "error"
      );
    } finally {
      setLoadingReservedData(false);
    }
  };

  const closeModal = () => {
    setSelectedCamera(null);
    setHasProductBundle(false);
  };

  const toggleRentOptions = () => {
    setShowRentOptions(!showRentOptions);
  };

  const addToCart = (camera) => {
    const cameraData = quantities[camera.id] || { quantity: 0, totalRate: 0 };
    const { quantity, totalRate } = cameraData;

    const newItem = {
      id: camera.id,
      name: camera.name,
      brand: camera.brand,
      price: camera.price,
      image: camera.image,
      price_list: camera.price_list,
      bundleItems: camera.bundleItems || [],
      quantity: quantity,
      amount: totalRate,
      item_name: camera.name,
    };

    setCartItems([newItem]);
    setIsCartOpen(true);
  };

  const closeCart = () => setIsCartOpen(false);

  const fetchQuantities = async () => {
    if (!pickupDate || !returnDate) return;

    setLoadingQuantities(true);
    try {
      const formattedPickupDate = formatDate(pickupDate);
      const formattedReturnDate = formatDate(returnDate);

      const quantityPromises = cameras.map((camera) =>
        getPriceListQty(
          camera.id,
          selectedPriceList,
          formattedPickupDate,
          formattedReturnDate
        )
      );

      const results = await Promise.all(quantityPromises);

      const updatedQuantities = results.reduce((acc, result, index) => {
        const cameraId = cameras[index].id;
        const quantity =
          result && result["the quantity"] !== undefined
            ? result["the quantity"]
            : 0;
        const totalRate =
          result && result["the total rate "] !== undefined
            ? result["the total rate "]
            : 0;
        acc[cameraId] = { quantity, totalRate };
        return acc;
      }, {});

      setQuantities(updatedQuantities);
    } catch (error) {
      console.error("Error fetching quantities for cameras:", error);
    } finally {
      setLoadingQuantities(false);
    }
  };  

  const fetchReturnQuantities = async () => {
    if (!pickupDate || !returnDate) return;

    setLoadingQuantities(true);
    try {
      const formattedPickupDate = formatDate(pickupDate);
      const formattedActaulReturnDate = formatDate(actual_returnDate);

      const quantityPromises = cameras.map((camera) =>
        gettQtyReturn(
          camera.id,
          selectedPriceList,
          formattedPickupDate,
          formattedActaulReturnDate
        )
      );

      const results = await Promise.all(quantityPromises);

      const updatedQuantities = results.reduce((acc, result, index) => {
        const cameraId = cameras[index].id;
        const quantity =
          result && result["the quantity"] !== undefined
            ? result["the quantity"]
            : 0;
        const totalRate =
          result && result["the total rate "] !== undefined
            ? result["the total rate "]
            : 0;
        acc[cameraId] = { quantity, totalRate };
        return acc;
      }, {});

      setQuantities(updatedQuantities);
    } catch (error) {
      console.error("Error fetching quantities for cameras:", error);
    } finally {
      setLoadingQuantities(false);
    }
  };

  const handleExtendButton = () => {
    if (mainCartItems.length > 0) {
      addToast("Please clear the cart before extending the booking.");
    } else {
      createQuotationForAllCameras(cameras);
    }
  };

  useEffect(() => {
    if (pickupDate && returnDate) {
      fetchQuantities();
    }
  }, [pickupDate, returnDate, cameras, selectedPriceList]);

  useEffect(() => {
    if (pickupDate && actual_returnDate) {
      fetchReturnQuantities();
    }
  }, [pickupDate, actual_returnDate, cameras, selectedPriceList]);

  if (error) return <h4>Error: {error}</h4>;

  return (
    <div className="flex justify-center items-center font-barlow">
      {loading || loadingQuantities ? (
        <div className="fixed inset-0 flex items-center justify-center">
          <div className="flex flex-col items-center justify-center">
            <div className="w-12 h-12 border-4 border-gray-300 border-t-[#F5C725] rounded-full animate-spin"></div>
            <p className="mt-4 text-gray-600 text-sm font-medium">
              Loading Items...
            </p>
          </div>
        </div>
      ) : (
        <div className="w-full main-container">
          <div className="flex flex-wrap items-center justify-between p-2">
            <div className="flex flex-1 items-center gap-1.5 mb-4 flex-wrap rent-options-container">
              <div className="relative inline-block text-left">
                <button
                  className={`flex items-center justify-center text-black border border-gray-500 px-2 py-1 text-xs rounded-md h-[25px] w-[70px] gap-1.5 transition-colors duration-300 ${
                    isSortActive || sortOption ? "bg-[#F5C725]" : ""
                  }`}
                  onClick={toggleSort}
                >
                  <BsArrowDownUp />
                  Sort
                  <IoIosArrowDown />
                </button>

                {isSortActive && (
                  <div className="absolute mt-1 w-36 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-10">
                    <div className="py-1 text-xs text-gray-700">
                      <button
                        className={`block px-4 py-2 w-full text-left ${
                          !sortOption ? "bg-[#F5C725]" : "hover:bg-[#F5C725]"
                        }`}
                        onClick={() => {
                          setSortOption(null);
                          setIsSortActive(false);
                        }}
                      >
                        Default
                      </button>
                      <button
                        className={`block px-4 py-2 w-full text-left ${
                          sortOption === "low_to_high"
                            ? "bg-[#F5C725]"
                            : "hover:bg-[#F5C725]"
                        }`}
                        onClick={() => {
                          setSortOption("low_to_high");
                          setIsSortActive(false);
                        }}
                      >
                        Price: Low to High
                      </button>
                      <button
                        className={`block px-4 py-2 w-full text-left ${
                          sortOption === "high_to_low"
                            ? "bg-[#F5C725]"
                            : "hover:bg-[#F5C725]"
                        }`}
                        onClick={() => {
                          setSortOption("high_to_low");
                          setIsSortActive(false);
                        }}
                      >
                        Price: High to Low
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5 rent-duration-buttons">
                {priceLists
                  .filter((priceList) => {
                    if (!pickupDate || !returnDate) return true;

                    const diffHours = dayjs(returnDate).diff(
                      dayjs(pickupDate),
                      "hour"
                    );

                    const shouldHide =
                      diffHours >= 24 && priceList.custom_valid_hour < 24;

                    return priceList.enabled === 1 && !shouldHide;
                  })
                  .map((priceList) => (
                    <button
                      key={priceList.price_list_name}
                      onClick={() =>
                        handlePriceListChange(priceList.price_list_name)
                      }
                      className={`text-black border border-gray-500 px-2 py-1 text-xs rounded-md h-[25px] w-auto min-w-[90px] ${
                        selectedPriceList === priceList.price_list_name
                          ? "bg-[#F5C725]"
                          : ""
                      }`}
                    >
                      {priceList.price_list_name}
                    </button>
                  ))}
              </div>
            </div>

            <div className="flex items-center justify-end w-full sm:w-auto gap-2 list-view-container mb-4">
              {forceAvailable && (
                <button
                  className="px-4 py-1 bg-[#F5C725] text-black text-sm font-bold rounded shadow-md hover:bg-yellow-600 transition-colors"
                  onClick={handleExtendButton}
                >
                  Add All Items to Cart
                </button>
              )}
              <button
                onClick={() => setActiveTab("grid")}
                className={`text-lg cursor-pointer transition-all duration-300 view-button ${
                  activeTab === "grid" ? "text-[#F5C725]" : "text-black"
                }`}
              >
                <BsGrid3X3Gap />
              </button>
              <button
                onClick={() => setActiveTab("list")}
                className={`text-xl cursor-pointer transition-all duration-300 view-button ${
                  activeTab === "list" ? "text-[#F5C725]" : "text-black"
                }`}
              >
                <HiViewList />
              </button>
            </div>

            {activeTab === "grid" && (
              <div className="flex flex-wrap w-full justify-center gap-2">
                {cameras.length > 0 ? (
                  cameras.map((camera, index) => {
                    const cameraData = quantities[camera.id] || { quantity: 0 };
                    const stockQty =
                      stockQuantities[camera.id] !== undefined
                        ? stockQuantities[camera.id]
                        : camera.custom_is_bulk_item === 1
                        ? camera.stock_quantity
                        : 1;
                    return (
                      <div
                        key={index}
                        className="w-full max-w-[400px] min-h-[215px] h-auto min-w-[200px] flex-1 border border-1 border-black rounded-lg relative cursor-pointer shadow-md text-center font-barlow transition-colors duration-300 hover:border-[#F5C725]"
                        onClick={() => {
                          if (!forceAvailable) {
                            openModal(camera);
                          }
                        }}
                      >
                        <div className="absolute top-1 left-1 w-[30px] h-[30px] bg-[#F5C725] rounded-full flex items-center justify-center">
                          <LuShoppingCart className="cart-icon" />
                        </div>
                        <div className="flex items-center justify-center w-auto px-[4px] py-[5px]">
                          <div className="h-full w-auto">
                            <img
                              src={camera.image}
                              className="h-[140px] w-auto"
                            />
                          </div>
                        </div>

                        <div className="flex flex-col items-start px-3 mt-[-10px]">
                          <div
                            className="flex items-baseline gap-1.5 mt-[3px] text-[13px] font-[350] truncate max-w-full"
                            title={
                              camera.brand
                                ? `${camera.brand} ${camera.name}`
                                : camera.name
                            }
                          >
                            <div className="h-auto ">
                              <strong className="font-bold text-[15px] ">
                                {camera?.brand}
                              </strong>{" "}
                              {camera.name}
                            </div>
                          </div>
                          <p
                            className={`text-xs mt-[1px] font-bold ${
                              camera.status.toLowerCase() === "available"
                                ? "text-[#34C759]"
                                : camera.status.toLowerCase() === "reserved"
                                ? "text-[#E56218]"
                                : camera.status.toLowerCase() === "rented"
                                ? "text-[#FF0F00]"
                                : "text-gray-500"
                            }`}
                          >
                            {camera.status}
                          </p>
                          <p className="text-xs mt-[1px] mb-1 truncate max-w-full">
                            {camera.warehouses ? (
                              <>
                                Warehouse: <strong>{camera.warehouses}</strong>
                              </>
                            ) : (
                              <>&nbsp;</>
                            )}
                          </p>
                          <div className="flex items-center justify-between w-full mb-1">
                            {camera.stock_quantity ? (
                              <p className="text-xs">
                                Stock Quantity:{" "}
                                <strong>{camera.stock_quantity}</strong>
                              </p>
                            ) : (
                              <p className="text-xs">&nbsp;</p>
                            )}
                            {camera.custom_is_bulk_item === 1 && (
                              <span className="bg-blue-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full ml-2">
                                BULK
                              </span>
                            )}
                          </div>

                          {camera.custom_is_bulk_item == 1 && (
                            <div
                              className="w-full mb-2 mt-1"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div className="flex items-center justify-between bg-gray-50 rounded-lg p-1 border border-gray-200">
                                <span className="text-xs font-medium text-gray-700">
                                  Select Qty:
                                </span>
                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleStockQuantityChange(camera.id, -1);
                                    }}
                                    disabled={stockQty <= 1}
                                    className="w-7 h-7 flex items-center justify-center rounded-md bg-white border border-gray-300 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                  >
                                    <FaMinus className="w-4 h-4 text-gray-700" />
                                  </button>
                                  <span className="text-sm font-bold min-w-[30px] text-center">
                                    {stockQty}
                                  </span>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleStockQuantityChange(camera.id, 1);
                                    }}
                                    disabled={stockQty >= camera.stock_quantity}
                                    className="w-7 h-7 flex items-center justify-center rounded-md bg-white border border-gray-300 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                  >
                                    <FaPlus className="w-4 h-4 text-gray-700" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          )}

                          <p className="text-xs mt-[1px] font-[370] mb-1">
                            {camera.price_list}{" "}
                            <strong className="text-sm">
                              Rs {camera.price}
                            </strong>
                          </p>
                        </div>
                        <div className="flex items-center justify-end h-[40px] mt-[-32px]">
                          <div className="flex items-center justify-center mr-3.5 bg-[#F5C725] gap-1.5 w-auto h-[22px] rounded-full px-2">
                            <span className="text-sm">
                              {camera.price_list}:
                              <strong className="font-bold text-[15px]">
                                {cameraData.quantity}
                              </strong>
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-gray-500 font-bold text-lg mt-5">
                    No items found.
                  </p>
                )}
                {hasProductBundle && selectedCamera && (
                  <CameraDetails
                    camera={selectedCamera}
                    onClose={closeModal}
                    onAddToCart={addToCart}
                    itemsState={itemsState}
                    setItemsState={setItemsState}
                  />
                )}

                {isCartOpen && (
                  <CartModal
                    cartItems={cartItems}
                    cartModalItems={cartModalItems}
                    closeCart={closeCart}
                    onContinueToCheckout={onContinueToCheckout}
                    Quantity={quantities}
                  />
                )}
              </div>
            )}
            {activeTab === "list" && (
              <Rentlist
                cameras={cameras}
                quantities={quantities}
                openModal={openModal}
                hasProductBundle={hasProductBundle}
                selectedCamera={selectedCamera}
                closeModal={closeModal}
                addToCart={addToCart}
                cartItems={cartItems}
                isCartOpen={isCartOpen}
                cartModalItems={cartModalItems}
                closeCart={closeCart}
                onContinueToCheckout={onContinueToCheckout}
              />
            )}
          </div>
          {totalPages > 1 && (
            <div className="pagination-container mb-4">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={onPageChange}
                selectedPriceList={selectedPriceList}
              />
            </div>
          )}
        </div>
      )}
      <ConfirmCheckoutModal
        isOpen={confirmModal}
        onClose={() => setConfirmModal(false)}
        title="Confirm"
        message="This item is already reserved. Do you want see details?"
        cancelMessage="No"
        confirmMessage="Yes"
        onConfirm={handleConfirm}
      />
      <CancelBookingModal
        isOpen={reservedItemsModal}
        onClose={() => setReservedItemsModal(false)}
        title="Reserved Booking Details"
        loadingReservedData={loadingReservedData}
        reservedData={reservedData}
        addToast={addToast}
        fetchData={fetchData}
      />
    </div>
  );
};

export default CameraList;
