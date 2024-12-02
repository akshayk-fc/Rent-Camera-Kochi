import { useState, useEffect } from "react";
import { getCameraList, getPriceLists } from "../../services/api.jsx";
import CameraDetails from "../CameraDetails/CameraDetails.jsx";
import CartModal from "../CartModal/CartModal.jsx";
import { LuShoppingCart } from "react-icons/lu";
import { IoMdAdd, IoMdRemove, IoIosArrowDown } from "react-icons/io";
import { BsArrowDownUp, BsGrid3X3Gap } from "react-icons/bs";
import { HiViewList } from "react-icons/hi";
// import canonImage from "../../assets/images/canon.png";
import Rentlist from "../RentList.jsx";

const CameraList = ({ selectedCategory, selectedBrands }) => {
  const [cameras, setCameras] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("grid");
  const [priceLists, setPriceLists] = useState([]);
  const [selectedPriceList, setSelectedPriceList] = useState("24 Hour");
  const [selectedCamera, setSelectedCamera] = useState(null);
  // const [quantities, setQuantities] = useState({});
  const [showRentOptions, setShowRentOptions] = useState(false);
  const [isSortActive, setIsSortActive] = useState(false);
  const [cartItems, setCartItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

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

  const handlePriceListChange = (priceList) => {
    setSelectedPriceList(priceList);
  };

  const toggleSort = () => setIsSortActive(!isSortActive);

  const openModal = (camera) => {
    setSelectedCamera(camera);
  };

  const closeModal = () => {
    setSelectedCamera(null);
  };

  // const increaseQuantity = (id) => {
  //   setQuantities((prevQuantities) => ({
  //     ...prevQuantities,
  //     [id]: (prevQuantities[id] || 0) + 1,
  //   }));
  // };

  // const decreaseQuantity = (id) => {
  //   setQuantities((prevQuantities) => ({
  //     ...prevQuantities,
  //     [id]: Math.max((prevQuantities[id] || 0) - 1, 0),
  //   }));
  // };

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
                        {/* <button
                          onClick={() => decreaseQuantity(camera.id)}
                          className="bg-transparent border-none"
                        >
                          <IoMdRemove className="text-[12px] text-[#F5C725] bg-[#262E2C] rounded-full flex items-center justify-center" />
                        </button> */}
                        <span className="text-sm">Quantity: <strong className="font-bold text-[15px]">{quantities[camera.id] || 0}</strong></span>
                        {/* <button
                          onClick={() => increaseQuantity(camera.id)}
                          className="bg-transparent border-none"
                        >
                          <IoMdAdd className="text-[12px] text-[#F5C725] bg-[#262E2C] rounded-full flex items-center justify-center" />
                        </button> */}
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
                  // Quantityplus={increaseQuantity}
                  // Quantityminus={decreaseQuantity}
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
