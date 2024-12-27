import React from "react";
import Rentlistview from "./Rentlistview";
import { getProductBundleList } from "../services/api.jsx";

const Rentlist = ({
  cameras,
  quantities,
  openModal
}) => {

  return (
    <div className="flex flex-wrap w-full justify-center gap-2">
      {cameras.map((camera, index) => {
        const cameraData = quantities[camera.id] || {
          quantity: 0,
          totalRate: 0,
        };
        const { quantity, totalRate } = cameraData;

        return (
          <div
            key={index}
            className="flex-none cursor-pointer"
            onClick={() => openModal(camera)}
          >
            <Rentlistview
              id={camera.id}
              status={camera.status || "Available"}
              price={camera.price}
              brand={camera.brand || "N/A"}
              name={camera.name || "N/A"}
              image={camera.image}
              price_list={camera.price_list}
              quantity={quantity}
              item_name={camera.id}
              amount={totalRate}
            />
          </div>
        );
      })}
    </div>
  );
};
export default Rentlist;
