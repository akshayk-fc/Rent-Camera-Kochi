import React from "react";
import Rentlistview from "./Rentlistview";
import CameraDetails from "./CameraDetails/CameraDetails.jsx";
import CartModal from "./CartModal/CartModal.jsx";

const Rentlist = ({
  cameras,
  quantities,
  openModal,
  hasProductBundle,
  selectedCamera,
  closeModal,
  addToCart,
  isCartOpen,
  cartItems,
  cartModalItems,
  closeCart,
  onContinueToCheckout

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
            onClick={() => openModal(camera)} // Use the openModal function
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
      {hasProductBundle && selectedCamera && (
        <CameraDetails
          camera={selectedCamera}
          onClose={closeModal}
          onAddToCart={addToCart}
        />
      )}

      {isCartOpen && (
        <CartModal
          cartItems={cartItems}
          cartModalItems={cartModalItems}
          closeCart={closeCart}
          onContinueToCheckout={onContinueToCheckout}
          Quantity={quantities}
        />
      )}
    </div>
  );
};

export default Rentlist;
