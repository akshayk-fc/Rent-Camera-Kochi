import React, { useState } from "react";
import { GoImage } from "react-icons/go";
import { IoIosArrowDown, IoIosArrowUp, IoMdPerson } from "react-icons/io";
import { MdLocalPhone } from "react-icons/md";
import {
  PiCaretUpDownLight,
  PiCaretDownBold,
  PiCaretUpBold,
} from "react-icons/pi";
import { LuImage, LuShoppingCart } from "react-icons/lu";

function RentalCart({ mainCartItems, setMainCartItems }) {
  const [showCustomDropdown, setShowCustomDropdown] = useState(false);


  const clearCart = () => {
    setMainCartItems([]);
    alert("Cart has been cleared!");
  };

  const [hoveredItemId, setHoveredItemId] = useState({});

  const handleMouseEnter = (itemId) => {
    setHoveredItemId(itemId);
  };

  const handleMouseLeave = () => {
    setHoveredItemId(null);
  };

  return (
    <div className="max-w-full mx-auto relative w-full px-4 sm:px-0">
      <div className="flex items-center justify-center mb-2">
        <div className="flex items-center justify-center gap-2 w-full">
          <div className="border border-black rounded-xl w-full font-bold sm:w-[80%] md:w-[70%] lg:w-[40%] flex items-center justify-center gap-2 p-2">
            <LuShoppingCart className="w-[20%] h-[5%] text-gray-700 cursor-pointer" />
            <span>In Cart</span>
          </div>
          <div className="border border-black rounded-xl w-full font-bold sm:w-[80%] md:w-[70%] lg:w-[40%] flex items-center justify-center gap-2 p-2">
            <button
              onClick={clearCart}
              className="text-gray-700 cursor-pointer"
            >
              Clear Cart
            </button>
          </div>
        </div>
      </div>

      <div className="flex-grow overflow-y-auto">
        {mainCartItems.length === 0 ? (
          <p className="text-center">Your cart is empty</p>
        ) : (
          <ul>
            {mainCartItems.map((item, index) => (
              <li key={index} className="flex flex-col items-center w-full">
                <div className="flex items-center p-0 border border-[#F5C725] rounded-md mb-1 w-full h-[70px] shadow-md">
                  <div className="bg-[#F5C725] flex items-center justify-center w-[85px] h-full rounded-md mr-2.5">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-[60px] h-auto"
                    />
                  </div>
                  <div className="flex flex-col items-start text-[11px] text-[#333] pl-0 w-auto min-w-[260px]">
                    <button
                      onMouseEnter={() => handleMouseEnter(index)}
                      onMouseLeave={() => handleMouseLeave(index)}
                      className="flex items-end justify-between ml-[250px]"
                    >
                      {hoveredItemId === index ? (
                        <IoIosArrowUp />
                      ) : (
                        <IoIosArrowDown />
                      )}
                    </button>
                    <div className="flex items-baseline gap-1.5 text-[12px] font-normal">
                      <strong>{item.brand}</strong>
                      {item.name}
                    </div>
                    <p className="mt-[5px]">
                      {item.price_list} <strong>Rs {item.price}</strong>
                    </p>
                  </div>
                </div>
                {item.bundleItems &&
                  Array.isArray(item.bundleItems) &&
                  item.bundleItems.length > 0 &&
                  hoveredItemId === index && (
                    <div>
                      {item.bundleItems.map((bundleItem, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between border border-[#F5C725] rounded-md  mb-0.5 h-auto w-full min-w-[370px]"
                        >
                          <div className="bg-[#F5C725] flex items-center justify-center w-[80px] h-[35px] rounded-sm mr-2.5">
                            <i>
                              <LuImage />
                            </i>
                          </div>
                          <span className="flex-grow text-[12px] text-[#333] pl-0 text-left font-semibold">
                            {bundleItem.bundle_item_name}
                          </span>
                          {/* <div className="pr-1">
                        <input
                          type="checkbox"
                          className="form-checkbox accent-[#F5C725]"
                          checked={bundleItem.checked}
                        />
                      </div> */}
                        </div>
                      ))}
                    </div>
                  )}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-4 border border-yellow-500 p-4 rounded-xl">
        <div className="grid grid-cols-1 gap-2">
          <input
            type="text"
            className="bg-[#4B5150] h-8 p-2 rounded-md w-full text-white text-sm"
            placeholder="Total"
          />
          <h5 className="text-black text-sm md:text-base">Delivery Boy</h5>
          <div className="relative">
            <button
              onClick={() => setShowCustomDropdown(!showCustomDropdown)}
              className="bg-[#4B5150] p-1 h-8 rounded-md w-full flex items-center justify-between"
            >
              <span className="text-gray-400 text-sm">Delivery Boy</span>
              <PiCaretUpDownLight fill="yellow" />
            </button>

            {showCustomDropdown && (
              <div className="mt-2 space-y-2">
                {["Deepak", "Rohit", "Sanjay"].map((name, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between h-14 bg-[#4B5150] rounded-md shadow-lg p-2"
                  >
                    <IoMdPerson className="bg-white border rounded-xl h-8 w-8" />
                    <div className="flex flex-col">
                      <span className="text-yellow-500 text-xs sm:text-sm">
                        {name}
                      </span>
                      <span className="text-yellow-500 text-xs sm:text-sm">
                        {`${name.toLowerCase()}@gmail.com`}
                      </span>
                    </div>
                    <MdLocalPhone fill="yellow" />
                  </div>
                ))}
              </div>
            )}
          </div>

          <input
            type="text"
            className="bg-[#4B5150] p-2 h-8 rounded-md w-full text-white text-sm"
            placeholder="Delivery Charges"
          />
          <input
            type="text"
            className="bg-[#4B5150] p-2 h-8 rounded-md w-full text-white text-sm"
            placeholder="Tax"
          />
        </div>

        <div className="mt-4 flex flex-col gap-3">
          <button className="bg-[#4B5150] h-8 text-white p-2 font-semibold rounded-md hover:bg-yellow-500 text-sm">
            Continue to Checkout
          </button>

          <div className="flex flex-col sm:flex-row gap-3 items-center">
            <div className="relative flex w-full sm:w-auto">
              <input
                type="text"
                className="bg-[#4B5150] p-2 h-8 rounded-md w-full pr-24 text-sm"
                placeholder="Enter OTP"
              />
              <button className="bg-yellow-500 h-8 w-1/3 rounded-md absolute right-0 top-0 transform -translate-y-0">
                Verify
              </button>
            </div>
          </div>

          <button className="bg-gray-400 h-10 text-white p-2 rounded-md hover:bg-green-600 text-sm">
            Confirm to Checkout
          </button>
        </div>
      </div>
    </div>
  );
}

export default RentalCart;
