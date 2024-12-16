import React from 'react';
import { LuShoppingCart } from "react-icons/lu";

const Rentlistview = ({ id, price, price_list, brand, model, status, cameraData }) => { 
  return (
    <div 
    className="border border-gray-500 w-full min-w-[215px] min-h-[147px] bg-white rounded-lg shadow-lg flex flex-col hover:border-yellow-500 font-barlow">
      {/* Header Section */}
      <div className="flex justify-between items-center p-2">
        <p className="text-gray-600 font-semibold text-base">ID {id}</p>
        <p className=" font-semibold text-base uppercase">{brand}</p>
        </div>
        <p className="font-semibold ml-2 mt-3"> {model}</p>

        <h4
  className={` ml-2 mt-2 text-base font-semibold ${
    status === 'Available'
      ? 'text-green-500'
      : status === 'Rented'
      ? 'text-red-500'
      : status === 'Reserved'
      ? 'text-orange-500'
      : 'text-gray-500'
  }`}
>
  {status}
</h4>

<div className="flex items-center justify-between">
  <p className="ml-2">
    <span className="font-semibold text-gray-500">{price_list} </span>
    <span className="font-semibold text-gray-900 ml-2">Rs {price}</span>
    <span className="font-semibold text-gray-900 ml-2">Quantity {cameraData}</span>
  </p>
  <div className="bg-yellow-400 rounded-full p-2 m-2">
    <LuShoppingCart className="w-5 h-5 text-black" />
  </div>
</div>
</div>
    );
};

export default Rentlistview;