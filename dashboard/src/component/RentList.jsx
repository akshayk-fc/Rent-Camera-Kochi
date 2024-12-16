import React from "react";
import Rentlistview from "./Rentlistview";

const Rentlist = ({ cameras, openModal, quantities }) => {
  return (
    <div className="flex flex-wrap w-full justify-center gap-2">
      {cameras.map((data, index) => {
        const cameraData = quantities[data.id] || {
          quantity: 0,
        };

        return (
          <div
            key={index}
            className="flex-none cursor-pointer"
            onClick={() => openModal(cameras)}
          >
            <Rentlistview
              id={data.id}
              status={data.status || "Available"}
              price={data.price}
              brand={data.brand || "N/A"}
              model={data.name || "N/A"}
              price_list={data.price_list}
              cameraData={cameraData.quantity}
            />
          </div>
        );
      })}
    </div>
  );
};
export default Rentlist;
