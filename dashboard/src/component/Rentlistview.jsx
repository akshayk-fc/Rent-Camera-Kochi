import React from "react";
import { LuShoppingCart } from "react-icons/lu";

const Rentlistview = ({
  id,
  price,
  price_list,
  brand,
  name,
  status,
  quantity,
}) => {
  return (
    <div className="border border-gray-500 w-full min-w-[230px] min-h-[147px] bg-white rounded-lg shadow-lg flex flex-col hover:border-yellow-500 font-barlow">
      {/* Header Section */}
      <div className="flex justify-between items-center p-2">
        <p className="text-black font-semibold text-sm">{id}</p>
        {/* <p className=" font-semibold text-base uppercase"></p> */}
        <div className="bg-yellow-400 rounded-full p-2">
          <LuShoppingCart className="w-5 h-5 text-black" />
        </div>
      </div>
      <p className="font-semibold ml-2 truncate w-[220px] mr-2">
        {brand} <span className="text-gray-600">{name}</span>
      </p>

      <h4
        className={` ml-2 mt-2 text-base font-semibold ${
          status === "Available"
            ? "text-green-500"
            : status === "Rented"
            ? "text-red-500"
            : status === "Reserved"
            ? "text-orange-500"
            : status === "Unavailable"
            ? "text-red-500"
            : "text-gray-500"
        }`} 
      >
        {status}
      </h4>

      <div className="flex items-center justify-between">
        <div className="ml-2">
          <span className="font-semibold text-gray-500">{price_list} </span>
          <span className="font-semibold text-gray-900 ml-2">Rs {price}</span>
        </div>
        <div className="flex text-sm items-center justify-center mr-2 bg-[#F5C725] gap-1.5 w-auto h-[22px] rounded-full px-1">
          <span className="text-gray-900 ml-2">
            {price_list} <span className="font-semibold text-sm px-1">{quantity}</span>
          </span>
        </div>
        
      </div>
    </div>
  );
};

export default Rentlistview;
