import { useState, useEffect } from "react";
import { getCameraList, getPriceLists ,getPriceListQty,gettQtyReturn} from "../../services/api.jsx";
import CameraDetails from "../CameraDetails/CameraDetails.jsx";
import CartModal from "../CartModal/CartModal.jsx";
import { LuShoppingCart } from "react-icons/lu";
import { IoMdAdd, IoMdRemove, IoIosArrowDown } from "react-icons/io";
import { BsArrowDownUp, BsGrid3X3Gap } from "react-icons/bs";
import { HiViewList } from "react-icons/hi";
import canonImage from "../../assets/images/canon.png";
import Rentlist from "../RentList.jsx";

const CameraList = ({ selectedCategory, selectedBrands ,quantity, pickupDate,
  returnDate,actual_returnDate}) => {
  const [cameras, setCameras] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("grid");
  const [priceLists, setPriceLists] = useState([]);
  const [selectedPriceList, setSelectedPriceList] = useState("24 Hour");
  const [selectedCamera, setSelectedCamera] = useState(null);
  const [quantities, setQuantities] = useState({});
  const [showRentOptions, setShowRentOptions] = useState(false);
  const [isSortActive, setIsSortActive] = useState(false);
  const [cartItems, setCartItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  // const [pickupDate, setPickupDate] = useState(null);
  // const [returnDate, setReturnDate] = useState(null);
  
;

const formatDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0"); // Add leading zero if month is less than 10
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");
  
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
};
 




const fetchQuantities = async () => {
  if (!pickupDate || !returnDate) return;

  const updatedQuantities = {...quantities};

  for (const camera of cameras) {
    console.log("Fetching quantity for camera:", camera.id);
    try {
      const formattedPickupDate = formatDate(pickupDate);
      const formattedReturnDate = formatDate(returnDate);

      // Call the backend to fetch the quantity and price
      const result = await getPriceListQty(
        camera.id,
        selectedPriceList,
        formattedPickupDate,
        formattedReturnDate
      );

      if (result && result.error) {
        console.warn(`Error fetching quantity for camera ${camera.id}:`, result.error);
        continue; // Skip if there is an error
      }

      console.log("result",result,quantities,camera?.id)

      // If no error, proceed to update the quantities
      if (result && result["the quantity"] !== undefined) {
        updatedQuantities[camera.id] = result["the quantity"]; // Set the quantity from the backend
        setQuantities(updatedQuantities);
        console.log("ppppp",updatedQuantities)
      } else {
        console.warn(`No quantity found for camera ${camera.id}`);
      }
    } catch (error) {
      console.error("Error fetching quantities for camera:", camera.id, error);
    }
  }

  console.log({ updatedQuantities });
  setQuantities(updatedQuantities);
};



const fetchReturnQuantities = async () => {
  if (!pickupDate || !actual_returnDate) return;

  const updatedQuantities = {};
  for (const camera of cameras) {
    try {
      const formattedPickupDate = formatDate(pickupDate);
      const formattedActualReturnDate = formatDate(actual_returnDate);

     

      const result = await gettQtyReturn(
        camera.id,
        selectedPriceList,
        formattedPickupDate,
        formattedActualReturnDate
      );

      if (result && result["the quantity"] !== undefined) {
        updatedQuantities[camera.id] = result["the quantity"]; // Set the quantity from the backend
        setQuantities(updatedQuantities);
        console.log("ppppp",updatedQuantities)
      } else {
        console.warn(`No quantity found for camera ${camera.id}`);
      }
    } catch (error) {
      console.error("Error fetching quantities for camera:", camera.id, error);
    }
  }

  setQuantities(updatedQuantities);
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
    const fetchCameraList = async () => {
      try {
        const result = await getCameraList(selectedCategory, selectedBrands);
        setCameraList(result);
      } catch (error) {
        console.error("Error fetching camera list:", error);
      }
    };
    fetchCameraList();
  }, [selectedCategory, selectedBrands]);


  useEffect(() => {
    const calculateTotalPrice = async () => {
      if (selectedCamera) {
        try {
          const result = await getPriceLists(
            selectedCamera.id,
            quantity
          );
          setTotalPrice(result.price * quantity); // Assuming the API returns a price
        } catch (error) {
          console.error("Error fetching price lists:", error);
        }
      }
    };
    calculateTotalPrice();
  }, [selectedCamera, quantity]);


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
          // price_list_id: "Hourly",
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
            description: item.item_description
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

  useEffect(() => {
    // Update the camera quantities based on the selected duration (hours)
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


  const handlePriceListChange = (priceList) => {
    setSelectedPriceList(priceList);
    fetchQuantities()
  };

  const toggleSort = () => setIsSortActive(!isSortActive);

  const openModal = (camera) => {
    setSelectedCamera(camera);
  };

  const closeModal = () => {
    setSelectedCamera(null);
  };

  const increaseQuantity = (id) => {
    setQuantities((prevQuantities) => ({
      ...prevQuantities,
      [id]: (prevQuantities[id] || 0) + 1,
    }));
  };

  const decreaseQuantity = (id) => {
    setQuantities((prevQuantities) => ({
      ...prevQuantities,
      [id]: Math.max((prevQuantities[id] || 0) - 1, 0),
    }));
  };

  const toggleRentOptions = () => {
    setShowRentOptions(!showRentOptions);
  };

  const addToCart = (camera) => {
    setCartItems([...cartItems, camera]);
    setIsCartOpen(true);
  };

  const closeCart = () => setIsCartOpen(false);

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
                    onClick={() => handlePriceListChange(priceList.price_list_name)}
                    className={`bg-white text-black border border-gray-500 px-2 py-1 text-xs rounded-md h-[25px] w-auto min-w-[90px]  ${
                      selectedPriceList === priceList.price_list_name ? "bg-[#F5C725]" : ""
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
                cameras.map((camera, index) => (
                  <div
                    key={index}
                    className="w-full max-w-[400px] h-[215px] min-w-[200px] flex-1 border border-1 border-black rounded-lg relative cursor-pointer shadow-md text-center font-barlow transition-colors duration-300 hover:border-[#F5C725]"
                    onClick={() => openModal(camera)}
                  >
                    <div
                      className="absolute top-1 left-1 w-[30px] h-[30px] bg-[#F5C725] rounded-full flex items-center justify-center"
                      onClick={(e) => e.stopPropagation()}
                    >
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
                      {camera.price_list} <strong>Rs {camera.price}</strong>
                      </p>
                    </div>
                    <div className="flex items-center justify-end h-[40px] mt-[-33px]">
                      <div
                        className="flex items-center justify-center mt-2 mr-3.5 bg-[#F5C725] gap-1.5 w-auto h-[22px] rounded-full px-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <span className="text-sm">
                          Quantity:{" "}
                          <strong className="font-bold text-[15px]">
                          {quantities[camera.id] || 0}
                          </strong>
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 font-bold text-lg mt-5">No items found.</p>
              )}
              {selectedCamera && (
                <CameraDetails
                  camera={selectedCamera}
                  onClose={closeModal}
                  onAddToCart={addToCart}
                />
              )}

              {isCartOpen && (
                <CartModal
                  cartItems={cartItems}
                  onClose={closeCart}
                  Quantityplus={increaseQuantity}
                  Quantityminus={decreaseQuantity}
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