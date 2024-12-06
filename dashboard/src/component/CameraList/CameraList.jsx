import Rentlist from "../RentList.jsx";
import { HiViewList } from "react-icons/hi";
import { useState, useEffect } from "react";
import { IoIosArrowDown } from "react-icons/io";
import { LuShoppingCart } from "react-icons/lu";
import CartModal from "../CartModal/CartModal.jsx";
import { BsArrowDownUp, BsGrid3X3Gap } from "react-icons/bs";
import CameraDetails from "../CameraDetails/CameraDetails.jsx";
import {
  getCameraList,
  getPriceLists,
  getProductBundleList,
  getPriceListQty,
  gettQtyReturn,
  createQuotation,
} from "../../services/api.jsx";

const CameraList = ({
  selectedCategory,
  selectedBrands,
  setMainCartItems,
  mainCartItems,
  onContinueToCheckout,
  cartModalItems,
  cartItems,
  setCartItems,
  setIsCartModalOpen,
  quantity,
  pickupDate,
  returnDate,
  actual_returnDate,
  selectedCustomer,
}) => {
  const [cameras, setCameras] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("grid");
  const [priceLists, setPriceLists] = useState([]);
  const [selectedPriceList, setSelectedPriceList] = useState("24 Hour");
  const [selectedCamera, setSelectedCamera] = useState(null);
  const [showRentOptions, setShowRentOptions] = useState(false);
  const [isSortActive, setIsSortActive] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [hasProductBundle, setHasProductBundle] = useState(false);
  const [quantities, setQuantities] = useState({});

  useEffect(() => {
    const fetchPriceLists = async () => {
      try {
        const data = await getPriceLists();
        setPriceLists(data);
      } catch (err) {
        console.error("Error fetching price lists:", err);
      }
    };

    fetchPriceLists();
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const filters = {};
        if (selectedCategory) filters.category_id = selectedCategory;
        if (selectedBrands) filters.brand_id = selectedBrands;
        if (selectedPriceList) filters.price_list_name = selectedPriceList;

        const data = await getCameraList({
          ...filters,
          page: 1,
          page_size: 20,
        });

        const formattedData = data
          .filter((item) => item.price_list_name === selectedPriceList)
          .map((item) => ({
            id: item.item_id,
            brand: item.brand_name,
            name: item.item_name,
            status: "Available",
            price: item.price || 0,
            price_list: item.price_list_name,
            image: item.item_image,
            description: item.item_description,
          }));

        setCameras(formattedData);
      } catch (err) {
        setError(err.message || "Failed to fetch data");
      } finally {
        setLoading(false);
      }
    };

    if (selectedCategory || selectedBrands) {
      fetchData();
    } else {
      fetchData();
    }
  }, [selectedCategory, selectedBrands, selectedPriceList]);

  const handlePriceListChange = (priceList) => {
    setSelectedPriceList(priceList);
  };

  const toggleSort = () => setIsSortActive(!isSortActive);

  const getCSRFToken = () => {
    return window.csrf_token;
  };

  const openModal = async (camera) => {
    try {
      const response = await getProductBundleList();
      const productBundles = response.message;

      const bundleData = productBundles.find(
        (bundle) => bundle.new_item_code === camera.id
      );

      if (bundleData) {
        setSelectedCamera({ ...camera, bundleData });
        setHasProductBundle(true);
      } else {
        setHasProductBundle(false);

        const cameraData = quantities[camera.id] || { quantity: 0, totalRate: 0 };
        const { quantity, totalRate } = cameraData;

        const newItem = {
          id: camera.id,
          name: camera.name,
          brand: camera.brand,
          price: camera.price,
          image: camera.image,
          price_list: camera.price_list,
          quantity: quantity,
          amount: totalRate,
        };
        const itemExists = mainCartItems.some((item) => item.id === newItem.id);

        if (itemExists) {
          setMainCartItems((prevArray) =>
            prevArray.map((item) =>
              item.id === newItem.id
                ? {
                    ...item,
                    quantity: item.quantity + newItem.quantity,
                    amount: item.amount + newItem.amount,
                  }
                : item
            )
          );
        } else {
          if (!selectedCustomer) {
            alert("Please select a customer before adding to the cart.");
            return;
          }

          if (!quantity || quantity <= 0) {
            alert("Quantity must be greater than zero.");
            return;
          }

          setMainCartItems((prevArray) => [...prevArray, newItem]);

          const bookingDetails = [
            {
              rental_item_id: camera.id,
              item_name: camera.name,
              pricelist_name: camera.price_list,
              price: camera.price,
              quantity: quantity,
              amount: totalRate,
            },
          ];

          console.log(bookingDetails);
          console.log("Quotation Data", {
            customer: selectedCustomer,
            booking_details: bookingDetails,
          });

          try {
            const csrfToken = getCSRFToken();
            if (!csrfToken) {
              alert("CSRF token not found");
              return;
            }
            const quotationResponse = await createQuotation(
              selectedCustomer,
              bookingDetails,
              quantity,
              csrfToken
            );

            console.log("API Response:", quotationResponse);
          } catch (error) {
            if (error.response) {
              console.error("Backend Response Error:", error.response);

              const backendError = error.response.data;
              alert(
                `Backend error: ${
                  typeof backendError === "object"
                    ? JSON.stringify(backendError, null, 2)
                    : backendError
                }`
              );
            } else if (error.request) {
              console.error("Request Error:", error.request);
              alert(
                "No response received from the server. Please check your network connection."
              );
            }
          }
        }
      }
    } catch (error) {
      console.error("Error fetching product bundle data:", error);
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
    const newItem = {
      id: camera.id,
      name: camera.name,
      brand: camera.brand,
      price: camera.price,
      image: camera.image,
      price_list: camera.price_list,
      bundleItems: camera.bundleItems || [],
    };

    setCartItems((prevCartItems) => [...prevCartItems, newItem]);
    setIsCartOpen(true);
  };
  const closeCart = () => setIsCartOpen(false);

  const formatDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const seconds = String(date.getSeconds()).padStart(2, "0");

    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  };

  const fetchQuantities = async () => {
    if (!pickupDate || !returnDate) return;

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
    }
  };

  const fetchReturnQuantities = async () => {
    if (!pickupDate || !returnDate) return;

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
    }
  };

  useEffect(() => {
    if (pickupDate && returnDate) {
      fetchQuantities();
    }
  }, [pickupDate, returnDate, cameras]);

  useEffect(() => {
    if (pickupDate && actual_returnDate) {
      fetchReturnQuantities();
    }
  }, [pickupDate, actual_returnDate, cameras]);

  useEffect(() => {
    const calculateTotalPrice = async () => {
      if (selectedCamera) {
        try {
          const result = await getPriceLists(selectedCamera.id, quantity);
          setTotalPrice(result.price * quantity); // Assuming the API returns a price
        } catch (error) {
          console.error("Error fetching price lists:", error);
        }
      }
    };
    calculateTotalPrice();
    console.log(calculateTotalPrice);
  }, [selectedCamera, quantity]);

  useEffect(() => {
    if (quantity > 0) {
      setQuantities((prevQuantities) => {
        const updatedQuantities = { ...prevQuantities };
        cameras.forEach((camera) => {
          updatedQuantities[camera.id] = quantity; // Set quantity based on the selected hours
        });
        return updatedQuantities;
      });
    }
  }, [quantity, cameras]);

  if (loading) return <p>Loading cameras...</p>;
  if (error) return <p>Error: {error}</p>;

  return (
    <div className="flex justify-center items-center font-barlow">
      <div className="w-full main-container">
        <div className="flex flex-wrap items-center justify-between p-2">
          <div className="flex flex-1 items-center gap-1.5 mb-4 flex-wrap rent-options-container">
            <button
              className={`flex items-center justify-center bg-white text-black border border-gray-500 px-2 py-1 text-xs rounded-md h-[25px] w-[70px] gap-1.5 transition-colors duration-300 ${
                isSortActive ? "bg-[#F5C725]" : ""
              }`}
              onClick={toggleSort}
            >
              <BsArrowDownUp />
              Sort
              <IoIosArrowDown />
            </button>

            {!showRentOptions ? (
              <button
                className="flex items-center justify-between bg-white text-black border border-gray-500 px-2 py-1 text-xs rounded-md h-[25px] w-full sm:w-[170px] gap-2"
                onClick={toggleRentOptions}
              >
                Pay for rent
                <IoIosArrowDown />
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-1.5 rent-duration-buttons">
                {priceLists
                  .filter((priceList) => priceList.enabled === 1)
                  .map((priceList) => (
                    <button
                      key={priceList.price_list_name}
                      onClick={() =>
                        handlePriceListChange(priceList.price_list_name)
                      }
                      className={`bg-white text-black border border-gray-500 px-2 py-1 text-xs rounded-md h-[25px] w-auto min-w-[90px]  ${
                        selectedPriceList === priceList.price_list_name
                          ? "bg-[#F5C725]"
                          : ""
                      }`}
                    >
                      {priceList.price_list_name}
                    </button>
                  ))}
                <button
                  className="bg-white text-black border-none px-4 py-1 text-xs rounded-md h-[25px]"
                  onClick={toggleRentOptions}
                >
                  <IoIosArrowDown />
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end w-full sm:w-auto gap-2 list-view-container mb-4">
            <button
              onClick={() => {
                setActiveTab("grid");
                onTabChange("grid");
              }}
              className="bg-white text-black border-none text-lg cursor-pointer transition-all duration-300 hover:text-[#F5C725] view-button"
            >
              <BsGrid3X3Gap />
            </button>
            <button
              onClick={() => {
                setActiveTab("list");
                onTabChange("list");
              }}
              className="bg-white text-black border-none text-lg cursor-pointer transition-all duration-300 hover:text-[#F5C725] view-button"
            >
              <HiViewList style={{ fontSize: "24", color: "#F5C725" }} />
            </button>
          </div>

          {activeTab === "grid" && (
            <div className="flex flex-wrap w-full justify-center gap-2">
              {cameras.length > 0 ? (
                cameras.map((camera, index) => {
                  const cameraData = quantities[camera.id] || {
                    quantity: 0,
                    totalRate: camera.price,
                  };
                  return (
                    <div
                      key={index}
                      className="w-full max-w-[400px] h-[215px] min-w-[200px] flex-1 border border-1 border-black rounded-lg relative cursor-pointer shadow-md text-center font-barlow transition-colors duration-300 hover:border-[#F5C725]"
                      onClick={() => openModal(camera)}
                    >
                      <div className="absolute top-1 left-1 w-[30px] h-[30px] bg-[#F5C725] rounded-full flex items-center justify-center">
                        <LuShoppingCart className="cart-icon" />
                      </div>
                      <div className="flex items-center justify-center">
                        <img
                          src={camera.image}
                          alt={camera.brand}
                          className="h-[155px] w-auto"
                        />
                      </div>
                      <div className="flex flex-col items-start px-3 mt-[-25px]">
                        <div className="flex items-baseline gap-1.5 mt-3 text-[13px] font-[350]">
                          <strong className="font-bold text-[15px]">
                            {camera.brand}
                          </strong>{" "}
                          {camera.name}
                        </div>
                        <p
                          className={`text-xs mt-[1px] font-bold ${
                            camera.status.toLowerCase() === "available"
                              ? "text-[#34C759]"
                              : camera.status.toLowerCase() === "reserved"
                              ? "text-[#E56218]"
                              : "text-[#FF0F00]"
                          }`}
                        >
                          {camera.status}
                        </p>
                        <p className="text-xs mt-[1px] font-[370]">
                          {camera.price_list} <strong>Rs {cameraData.totalRate}</strong>
                        </p>
                      </div>
                      <div className="flex items-center justify-end h-[40px] mt-[-33px]">
                        <div className="flex items-center justify-center mt-2 mr-3.5 bg-[#F5C725] gap-1.5 w-auto h-[22px] rounded-full px-2">
                          <span className="text-sm">
                            Quantity:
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
                />
              )}

              {isCartOpen && (
                <CartModal
                  cartItems={cartItems}
                  cartModalItems={cartModalItems}
                  closeCart={closeCart}
                  onContinueToCheckout={onContinueToCheckout}
                  onCloseCart={() => setIsCartModalOpen(false)}
                  Quantity={quantities}
                />
              )}
            </div>
          )}
          {activeTab === "list" && <Rentlist cameras={cameras} />}
        </div>
      </div>
    </div>
  );
};

export default CameraList;
