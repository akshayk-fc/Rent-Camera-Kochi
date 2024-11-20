import React from "react";
import { LuImage } from "react-icons/lu";

function CameraDetails({ camera, onClose, onAddToCart }) {
  const handleAddToCart = () => {
    onAddToCart(camera);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/20 flex justify-center items-center z-50">
      <div
        className="bg-white p-4 sm:p-6 rounded-lg max-w-[600px] w-[100%] text-center relative shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="absolute top-7 right-9 bg-transparent border-none text-md cursor-pointer"
          onClick={onClose}
        >
          X
        </button>
        <div className="flex flex-col rounded-lg p-5 border border-[#F5C725]">
          <div className="flex flex-row gap-5">
            <div className="flex-[1.5] border-r border-[#F5C725] pr-0 text-left">
              <div className="flex flex-col items-start gap--1">
                <strong className="text-[25px] mb-1">{camera.brand}</strong>
                <p className="text-[25px] m-0">{camera.name}</p>
                <p
                  className={`text-[14px] mt-[-5px] font-bold ${
                    camera.status.toLowerCase() === "available"
                      ? "text-[#34C759]"
                      : camera.status.toLowerCase() === "reserved"
                      ? "text-[#E56218]"
                      : "text-[#FF0F00]"
                  }`}
                >
                  {camera.status}
                </p>
              </div>
              <div className="mt-[-20px] mr-0 flex flex-col justify-center items-start">
                <img
                  src={camera.image}
                  alt={camera.brand}
                  className="h-[160px] w-auto"
                />
                <p className="text-[12px] mt-0">
                  1 day <strong>Rs {camera.price}</strong>
                </p>
              </div>
            </div>

            <div className="flex-[2] pl-0">
              <div className="bg-white rounded-lg p-4 shadow-md mt-5">
                {[
                  { name: "SD 64", checked: true },
                  { name: "BATTERY-2NOS", checked: true },
                  { name: "CHARGER", checked: true },
                  { name: "CAMERA FRONT CAP", checked: false },
                ].map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between border border-[#F5C725] rounded-md mb-2 w-[250px]"
                  >
                    <div className="bg-[#F5C725] flex items-center justify-center w-[76px] h-[35px] rounded-sm mr-2.5">
                      <i>
                        <LuImage />
                      </i>
                    </div>
                    <span className="flex-grow text-[12px] text-[#333] pl-0 text-left font-semibold">
                      {item.name}
                    </span>
                    <div className="pr-1">
                      <input
                        type="checkbox"
                        className="form-checkbox accent-[#F5C725]"
                        checked={item.checked}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <button
                className="mt-6 h-[28px] w-[230px] bg-[#4B5150] text-white font-bold border-none rounded-md text-[11px] cursor-pointer hover:bg-[#F5C725]"
                onClick={handleAddToCart}
              >
                Add to Cart
              </button>
            </div>
          </div>

          {/* Description */}
          <div className="mt-5 text-[14px] text-[#555] text-left border-t-2 border-[#4B5150]">
            <h3 className="text-base font-bold text-[#F5C725]">Description</h3>
            <p className="text-[10px]">
              {camera.description ||
                "The ARRI ALEXA 35 is a groundbreaking digital cinema camera that sets a new standard for the industry. Featuring a Super 35 format 4.6K sensor and REVEAL Color Science, this camera delivers stunning image quality with 17 stops of dynamic range, providing filmmakers with more flexibility in both high and low-light conditions. The ALEXA 35 excels in capturing natural skin tones, rich colors, and impressive low-light performance, making it a versatile tool for diverse shooting environments."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CameraDetails;
