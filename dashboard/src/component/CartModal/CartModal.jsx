import React, { useState } from "react";
import { LuImage, LuShoppingCart } from "react-icons/lu";
import { IoMdAdd, IoMdRemove, IoIosArrowDown, IoIosArrowUp } from "react-icons/io";

const CartModal = ({
  cartItems,
  onClose,
  Quantityplus,
  Quantityminus,
  Quantity,
}) => {

  const [showAccessories, setAccessories] = useState({});

  const handleMouseEnter = (itemId) => {
    setAccessories((prevState) => ({
      ...prevState,
    [itemId]: true,
    }));
  };

  const handleMouseLeave = (itemId) => {
    setAccessories((prevState) => ({
      ...prevState,
      [itemId]: false,
    }));
  };

  return (
    <div
      className="fixed inset-0 bg-black/20 flex justify-end items-center shadow-lg z-50"
      onClick={onClose}
    >
      <div
        className="bg-white p-2.5 flex flex-col h-[90%] mt-16 mr-12 w-[280px] rounded-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="absolute top-25 left-50 mt-[-25px] ml-[-30px] w-[50px] h-[50px] bg-[#F5C725] rounded-full flex items-center justify-center"
          onClick={(e) => e.stopPropagation()}
        >
          <LuShoppingCart
            style={{ fontSize: "30", color: "white" }}
            className="cart-icon"
          />
        </div>

        <button className="self-end bg-none border-none text-[20px] p-2 cursor-pointer"
          onClick={onClose}>
          x
        </button>

        <h3 className="text-center mt-[-20px] pb-7 font-semibold text-[11px]">
          My Cart
        </h3>

        <div className="flex-grow overflow-y-auto">
          {cartItems.length === 0 ? (
            <p className="text-center">Your cart is empty</p>
          ) : (
            cartItems.map((item, index) => (
              <div
                key={index}
                className="flex flex-col items-center w-full"
                
              >
                <div className="flex items-center p-0 border border-[#F5C725] rounded-md mb-1 w-auto h-[65px] shadow-md"
                >

                  <div className="bg-[#F5C725] flex items-center justify-center w-[76px] h-[65px] rounded-md mr-2.5">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-[60px] h-auto"
                    />
                  </div>
                  <div className="flex flex-col items-start text-[11px] text-[#333] pl-0 w-auto min-w-[165px]">        
                      <button
                      onMouseEnter={() => handleMouseEnter(item.id)}
                      onMouseLeave={() => handleMouseLeave(item.id)}
                      className="flex items-end justify-between ml-[150px]"
                    >
                      {showAccessories[item.id] ? <IoIosArrowUp /> : <IoIosArrowDown /> }
                        
                    </button>
                    <div className="flex items-baseline gap-1.5 text-[12px] font-normal">
                      <strong>{item.brand}</strong>
                      {item.name}
                    </div>
                      <p className="mt-[5px]">
                      {item.price_list} <strong>Rs {item.price}</strong>
                      </p>
                    <div className="flex items-center justify-end h-[40px] mt-[-33px]">
                      <div
                        className="flex items-center justify-center ml-[120px] mt-[9px] bg-gray-900 gap-0.5 w-[37px] h-[14px] rounded-full"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          onClick={() => Quantityminus(item.id)}
                          className="bg-transparent border-none"
                        >
                          <IoMdRemove className="text-[10px] text-gray-500 bg-white rounded-full flex items-center justify-center" />
                        </button>
                        <span className="text-[12px] text-white">{Quantity[item.id] || 0}</span>
                        <button
                          onClick={() => Quantityplus(item.id)}
                          className="bg-transparent border-none"
                        >
                          <IoMdAdd className="text-[10px] text-gray-500 bg-white rounded-full flex items-center justify-center" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
                {showAccessories[item.id] && (
                  <div >
                  {[
                    { name: "SD 64", checked: true },
                    { name: "BATTERY-2NOS", checked: true },
                    { name: "CHARGER", checked: true },
                  ].map((accessory, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between border border-[#F5C725] rounded-md  mb-0.5 h-auto w-auto min-w-[250px]"
                    >
                      <div className="bg-[#F5C725] flex items-center justify-center w-[80px] h-[35px] rounded-sm mr-2.5">
                        <i>
                          <LuImage />
                        </i>
                      </div>
                      <span className="flex-grow text-[12px] text-[#333] pl-0 text-left font-semibold">
                        {accessory.name}
                      </span>
                      <div className="pr-1">
                        <input
                          type="checkbox"
                          className="form-checkbox accent-[#F5C725]"
                          checked={accessory.checked}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                )}
              </div>
            ))
          )}
        </div>

        <button className="bg-[#262E2C] text-white py-2 text-center font-bold cursor-pointer border-none rounded-md mt-4">
          Continue to Checkout
        </button>
      </div>
    </div>
  );
};

export default CartModal;