import React, { useState } from 'react';
import { GoImage } from "react-icons/go";
import { IoMdPerson } from "react-icons/io";
import { MdLocalPhone } from "react-icons/md";
import { PiCaretUpDownLight, PiCaretDownBold, PiCaretUpBold } from "react-icons/pi";
import { LuShoppingCart } from "react-icons/lu";
import rentcartImage from '../../assets/images/rentalcart/rental-camera.png'

function RentalCartItem({ name, price }) {
  const [showDropdown, setShowDropdown] = useState(false);
  const [value, setValue] = useState(0);  // State for counter value

  // Handle increment and decrement of counter
  const increment = () => setValue(value + 1);
  const decrement = () => setValue(value > 0 ? value - 1 : 0);  // Prevent negative values
  
  return (
    <div className="mb-1 ">
      <div className="border border-yellow-300 rounded-xl mb-1  flex h-10 sm:h-20  md:h-20  lg:h-20 relative w-full">
        {/* Left yellow container with full height */}
        <div className="w-1/3 bg-yellow-500 flex items-center justify-center h-full p-4 sm:p-3 md:p-4">
          <img
            src={rentcartImage}// Replace with your image path or URL
            alt="Camera icon"
            className="w-10 sm:w-12 md:w-16 lg:w-20 object-contain"
          />
        </div>

        <div className="flex flex-col h-full justify-center pl-2"> {/* Added padding-left adjustment */}
          <h6 className="font-bold text-xs sm:text-xs">{name}</h6>
          <p className="text-xs sm:text-xs">{price}</p>
        </div>
        
        {/* Dropdown button */}
        <div className="absolute right-2 flex items-center">
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="text-gray-600 hover:text-gray-800"
          >
            {showDropdown ? <PiCaretUpBold /> : <PiCaretDownBold />}
          </button>
        </div>

        {/* Black container with + and - counter */}
        <div className="absolute right-3 top-1/2  lg:top-2/3 transform -translate-y-1/2 flex items-center bg-black text-white p-1 rounded-xl lg:w-[20%] sm:w-[30%] h-5">
          <button
            onClick={decrement}
            className="flex justify-center items-center w-5 h-4 bg-white rounded-full mr-1"
          >
            <span className="text-black text-sm">-</span>
          </button>

          <span className="text-xs">{value}</span>

          <button
            onClick={increment}
            className="flex justify-center items-center w-5 h-4 bg-white rounded-full ml-1"
          >
            <span className="text-black text-sm">+</span>
          </button>
        </div>
      </div>

      {/* Dropdown with items */}
      {showDropdown && (
        <div className="border-t">
          {/* Each item with a yellow border and icon */}
          <div className="flex items-center justify-between border-2 border-yellow-300 rounded-md shadow-lg mb-2">
            <div className="flex items-center space-x-2 w-full h-20 sm:h-16">
              <div className="w-[32%] h-full bg-yellow-500 flex items-center justify-center rounded-md">
                <GoImage className="w-6 h-6 text-white" />
              </div>
              <div className="flex flex-col h-full justify-center">
                <p className="text-xs sm:text-sm">SD 64</p>
                <p className="text-xs sm:text-sm">1 day Rs 0.00</p>
              </div>
            </div>
            <div className="w-6 h-6 flex items-center justify-center">
              <input type="checkbox" className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-center justify-between border-2 border-yellow-300 rounded-md shadow-lg mb-2">
            <div className="flex items-center space-x-2 w-full h-20 sm:h-16">
              <div className="w-[32%] h-full bg-yellow-500 flex items-center justify-center rounded-md">
                <GoImage className="w-6 h-6 text-white" />
              </div>
              <div className="flex flex-col h-full justify-center">
                <p className="text-xs sm:text-sm">SD 64</p>
                <p className="text-xs sm:text-sm">1 day Rs 0.00</p>
              </div>
            </div>
            <div className="w-6 h-6 flex items-center justify-center">
              <input type="checkbox" className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-center justify-between border-2 border-yellow-300 rounded-md shadow-lg mb-2">
            <div className="flex items-center space-x-2 w-full h-20 sm:h-16">
              <div className="w-[32%] h-full bg-yellow-500 flex items-center justify-center rounded-md">
                <GoImage className="w-6 h-6 text-white" />
              </div>
              <div className="flex flex-col h-full justify-center">
                <p className="text-xs sm:text-sm">SD 64</p>
                <p className="text-xs sm:text-sm">1 day Rs 0.00</p>
              </div>
            </div>
            <div className="w-6 h-6 flex items-center justify-center">
              <input type="checkbox" className="w-4 h-4" />
            </div>
          </div>
          {/* Repeat similar items */}
        </div>
      )}
    </div>
  );
}

function RentalCart() {
  const [showCustomDropdown, setShowCustomDropdown] = useState(false);

  return (
    <div className="max-w-full mx-auto relative w-full px-4 sm:px-0"> {/* Ensure no padding on small screens */}
      <div className="flex items-center justify-center mb-2">
        <div className="border border-black rounded-xl w-full font-bold sm:w-[80%] md:w-[70%] lg:w-[40%] flex items-center justify-center gap-2 p-2">
          {/* Cart icon */}
          <LuShoppingCart className="w-[20%] h-[5%] text-gray-700 cursor-pointer" />
          <span>In Cart</span>
        </div>
      </div>

      {/* Rendering Rental Cart Items */}
      <RentalCartItem name="Nikon Z6 Mirrorless Body" price="1 day Rs 0.00" />
      <RentalCartItem name="Nikon Z6 Mirrorless Body" price="1 day Rs 0.00" />
      <RentalCartItem name="Nikon Z6 Mirrorless Body" price="1 day Rs 0.00" />
      <RentalCartItem name="Nikon Z6 Mirrorless Body" price="1 day Rs 0.00" />

      {/* Section below with textboxes */}
      <div className="mt-4 border border-yellow-500 p-4 rounded-xl">
        {/* Textbox, dropdown, and buttons */}
        <div className="grid grid-cols-1 gap-2">
          <input
            type="text"
            className="bg-gray-700 h-8 p-2 rounded-md w-full text-white text-sm"
            placeholder="Total"
          />
          <h5 className="text-black text-sm md:text-base">Delivery Boy</h5>
          <div className="relative">
            <button
              onClick={() => setShowCustomDropdown(!showCustomDropdown)}
              className="bg-gray-700 p-1 h-8 rounded-md w-full flex items-center justify-between"
            >
              <span className="text-gray-400 text-sm">Delivery Boy</span>
              <PiCaretUpDownLight fill="yellow" />
            </button>

            {showCustomDropdown && (
              <div className="mt-2 space-y-2">
                {["Deepak", "Rohit", "Sanjay"].map((name, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between h-14 bg-gray-700 rounded-md shadow-lg p-2"
                  >
                    <IoMdPerson className="bg-white border rounded-xl h-8 w-8" />
                    <div className="flex flex-col">
                      <span className="text-yellow-500 text-xs sm:text-sm">{name}</span>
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
            className="bg-gray-700 p-2 h-8 rounded-md w-full text-white text-sm"
            placeholder="Delivery Charges"
          />
          <input
            type="text"
            className="bg-gray-700 p-2 h-8 rounded-md w-full text-white text-sm"
            placeholder="Tax"
          />
        </div>

        <div className="mt-4 flex flex-col gap-3">
          <button className="bg-gray-700 h-8 text-white p-2 font-semibold rounded-md hover:bg-yellow-500 text-sm">
            Continue to Checkout
          </button>

          <div className="flex flex-col sm:flex-row gap-3 items-center">
            <div className="relative flex w-full sm:w-auto">
              <input
                type="text"
                className="bg-gray-700 p-2 h-8 rounded-md w-full pr-24 text-sm"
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
