import React, { useState } from "react";
import CameraDetails from "../CameraDetails/CameraDetails.jsx";
import CartModal from "../CartModal/CartModal.jsx";
import { LuShoppingCart } from "react-icons/lu";
import { IoMdAdd, IoMdRemove, IoIosArrowDown } from "react-icons/io";
import { BsArrowDownUp, BsGrid3X3Gap } from "react-icons/bs";
import { HiViewList } from "react-icons/hi";
import canonImage from "../../assets/images/canon.png";
import nikonImage from "../../assets/images/nikon.png";
import sonyImage from "../../assets/images/sony.png";
import goproImage from "../../assets/images/gopro.png";
// import Rentlistview from '../Rentlistview';
import Rentlist from "../RentList.jsx";

// import "./CameraList.css";

const CameraList = () => {
  const cameras = [
    {
      id: 1,
      brand: "Canon",
      name: "5D Mark III Body",
      status: "Available",
      price: 2000,
      image: canonImage,
    },
    {
      id: 2,
      brand: "Nikon",
      name: "5D Mark III Body",
      status: "Reserved",
      price: 1400,
      image: nikonImage,
    },
    {
      id: 3,
      brand: "Sony",
      name: "a76 V",
      status: "Rented",
      price: 2000,
      image: sonyImage,
    },
    {
      id: 4,
      brand: "GoPro",
      name: "HERO09 Black",
      status: "Reserved",
      price: 2000,
      image: goproImage,
    },
  ];
  const [activeTab, setActiveTab] = useState("grid");
  const [selectedCamera, setSelectedCamera] = useState(null);
  const [quantities, setQuantities] = useState({});
  const [showRentOptions, setShowRentOptions] = useState(false);
  const [isSortActive, setIsSortActive] = useState(false);
  const [cartItems, setCartItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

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

  return (
    <div className="flex justify-center items-center font-barlow">
      <div className="main-container">
        <div className="flex flex-wrap items-center justify-between gap-4">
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
                <button className="bg-white text-black border border-gray-500 px-2 py-1 text-xs rounded-md h-[25px] w-[70px]">
                  12 Hours
                </button>
                <button className="bg-white text-black border border-gray-500 px-2 py-1 text-xs rounded-md h-[25px] w-[70px]">
                  Hourly
                </button>
                <button className="bg-white text-black border border-gray-500 px-2 py-1 text-xs rounded-md h-[25px] w-[70px]">
                  Daily
                </button>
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
              <div className="grid gap-1.5 p-0 2xl:grid-cols-4 xl:grid-cols-3 lg:grid-cols-2 sm:grid-cols-1 w-full">
                {cameras.map((camera) => (
                  <div
                    key={camera.id}
                    className="w-full h-[215px] border border-1 border-black rounded-lg relative cursor-pointer shadow-md text-center font-barlow transition-colors duration-300 hover:border-[#F5C725]"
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
                        Per day <strong>Rs {camera.price}</strong>
                      </p>
                    </div>
                    <div className="flex items-center justify-end h-[40px] mt-[-33px]">
                      <div
                        className="flex items-center justify-center mt-2 mr-3.5 bg-[#F5C725] gap-1.5 w-[51px] h-[19px] rounded-full px-3"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          onClick={() => decreaseQuantity(camera.id)}
                          className="bg-transparent border-none"
                        >
                          <IoMdRemove className="text-[12px] text-[#F5C725] bg-[#262E2C] rounded-full flex items-center justify-center" />
                        </button>
                        <span className="text-sm">
                          {quantities[camera.id] || 0}
                        </span>
                        <button
                          onClick={() => increaseQuantity(camera.id)}
                          className="bg-transparent border-none"
                        >
                          <IoMdAdd className="text-[12px] text-[#F5C725] bg-[#262E2C] rounded-full flex items-center justify-center" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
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

                {cameras.map((camera) => (
                  <div
                    key={camera.id}
                    className="w-full h-[215px] border border-1 border-black rounded-lg relative cursor-pointer shadow-md text-center font-barlow transition-colors duration-300 hover:border-[#F5C725]"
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
                        Per day <strong>Rs {camera.price}</strong>
                      </p>
                    </div>
                    <div className="flex items-center justify-end h-[40px] mt-[-33px]">
                      <div
                        className="flex items-center justify-center mt-2 mr-3.5 bg-[#F5C725] gap-1.5 w-[51px] h-[19px] rounded-full px-3"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          onClick={() => decreaseQuantity(camera.id)}
                          className="bg-transparent border-none"
                        >
                          <IoMdRemove className="text-[12px] text-[#F5C725] bg-[#262E2C] rounded-full flex items-center justify-center" />
                        </button>
                        <span className="text-sm">
                          {quantities[camera.id] || 0}
                        </span>
                        <button
                          onClick={() => increaseQuantity(camera.id)}
                          className="bg-transparent border-none"
                        >
                          <IoMdAdd className="text-[12px] text-[#F5C725] bg-[#262E2C] rounded-full flex items-center justify-center" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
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

                {cameras.map((camera) => (
                  <div
                    key={camera.id}
                    className="w-full h-[215px] border border-1 border-black rounded-lg relative cursor-pointer shadow-md text-center font-barlow transition-colors duration-300 hover:border-[#F5C725]"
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
                    <div className="flex flex-col items-start px-3 mt-[-30px]">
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
                        Per day <strong>Rs {camera.price}</strong>
                      </p>
                    </div>
                    <div className="flex items-center justify-end h-[40px] mt-[-33px]">
                      <div
                        className="flex items-center justify-center mt-2 mr-3.5 bg-[#F5C725] gap-1.5 w-[51px] h-[19px] rounded-full px-3"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          onClick={() => decreaseQuantity(camera.id)}
                          className="bg-transparent border-none"
                        >
                          <IoMdRemove className="text-[12px] text-[#F5C725] bg-[#262E2C] rounded-full flex items-center justify-center" />
                        </button>
                        <span className="text-sm">
                          {quantities[camera.id] || 0}
                        </span>
                        <button
                          onClick={() => increaseQuantity(camera.id)}
                          className="bg-transparent border-none"
                        >
                          <IoMdAdd className="text-[12px] text-[#F5C725] bg-[#262E2C] rounded-full flex items-center justify-center" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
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
          {activeTab === "list" && (
              <Rentlist />
          )}

        </div>
      </div>
    </div>
  );
};

export default CameraList;
