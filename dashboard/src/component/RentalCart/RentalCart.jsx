import React, { useState, useEffect } from "react";
import { GoImage } from "react-icons/go";
import { IoIosArrowDown, IoIosArrowUp, IoMdPerson } from "react-icons/io";
import { MdLocalPhone } from "react-icons/md";
import {
  PiCaretUpDownLight,
  PiCaretDownBold,
  PiCaretUpBold,
} from "react-icons/pi";
import { LuImage, LuShoppingCart } from "react-icons/lu";
import {
  deleteQuotation,
  submitQuotation,
  submitQuotationWithoutBooking,
  CreateSaleOrder,
  getSalesPerson,
  generateOtp,
  validateOtp,
  extendBooking,
  updateAdditionalDiscount,
} from "../../services/api.jsx";
import ConfirmCheckoutModal from "../ConfirmationModal/ConfirmCheckoutModal.jsx";
import QuotationSubmitModal from "../ConfirmationModal/QuotationSubmitModal.jsx";
import { VITE_PUBLIC_REDIRECT_URL } from "../../../../constants.js";



function RentalCart({
  mainCartItems,
  setMainCartItems,
  selectedCustomer,
  quotationNames,
  addToast,
  totalAmountCart,
  settotalAmountCart,
  forceAvailable,
  financialData,
  exbookingEntryName,
  salesAvailable,
}) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCustomDropdown, setShowCustomDropdown] = useState(false);
  const [isClearCartModalOpen, setClearCartModalOpen] = useState(false);
  const [isCheckoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [isConfirmCheckoutOpen, setConfirmCheckoutOpen] = useState(false);
  const [salesPersons, setSalesPersons] = useState([]);
  const [selectedSalesPerson, setSelectedSalesPerson] = useState("");
  const [enteredOtp, setEnteredOtp] = useState("");
  const [isOtpVerified, setOtpVerified] = useState(false);
  const [isOtpSent, setOtpSent] = useState(false);
  const [hoveredItemId, setHoveredItemId] = useState({});
  const [additionaDiscountPercentage,setadditionaDiscountPercentage]= useState("")
  const [additionalDiscountAmount,setadditionalDiscountAmount]=useState("")
  const [grandTotal, setGrandTotal] = useState(null);
  const [displayDiscount, setDisplayDiscount] = useState(0);
  const [isDisabled, setIsDisabled] = useState(false);
  const [isAddDiscount,setAddDiscount]=useState(false);
  const [isAddPercentage,setAddPercentage]=useState(false);
  
  // API Functionalities.

  const getCSRFToken = () => {
    return window.csrf_token;
  };

  const deleteClearCart = async () => {
    try {
      setClearCartModalOpen(false);
      const csrfToken = getCSRFToken();
      const deleteResponse = await deleteQuotation(selectedCustomer, csrfToken);
      if (deleteResponse.message?.success) {
        setMainCartItems([]);
        addToast("Cart Cleared successfully", "success");
        settotalAmountCart([]);
      } else {
        addToast(
          deleteResponse.message?.error || "Failed to delete quotation.",
          "error"
        );
      }
    } catch (error) {
      addToast(
        error.message || "An error occurred while deleting the cart.",
        "error"
      );
    }
  };

  const proceedCheckout = async () => {
    try {
      setCheckoutModalOpen(false);

      const csrfToken = getCSRFToken();
      const quotationName = quotationNames[0];
      if (!quotationName) {
        addToast("Quotation name not found.", "error");
        return;
      }

      if (!selectedSalesPerson) {
        addToast("Please select a delivery boy.", "error");
        return;
      }

      const submitResponse = await submitQuotation(
        quotationName,
        selectedSalesPerson,
        csrfToken
      );
      if (submitResponse.message?.message) {
        addToast(
          "Sales Order and Booking Entry created successfully",
          "success"
        );
        setMainCartItems([]);

        const salesOrderName = submitResponse.message.sales_order_name;
        if (salesOrderName) {
          const redirectUrl = `${VITE_PUBLIC_REDIRECT_URL}/${salesOrderName}`;
          window.location.href = redirectUrl;
        } else {
          addToast("Sales order name not found in the response.", "error");
        }
      } else {
        addToast("Please submit the Quotation first", "error");
      }
    } catch (error) {
      addToast(
        error.message || "An error occurred while processing the checkout.",
        "error"
      );
    }
  };

  const confirmClearCart = async () => {
    try {
      setClearCartModalOpen(false);

      const csrfToken = getCSRFToken();
      if (!csrfToken) {
        addToast("CSRF token not found", "error");
        return;
      }

      const quotationName = quotationNames[0];
      if (!quotationName) {
        addToast("Quotation name not found.", "error");
        return;
      }

      const submitResponse = await submitQuotationWithoutBooking(
        quotationName,
        csrfToken
      );
      if (submitResponse.message?.message) {
        addToast("Quotation saved successfully", "success");
        setMainCartItems([]);
        settotalAmountCart([]);
      } else {
        addToast(
          submitResponse.message?.error || "Failed to submit quotation.",
          "error"
        );
      }
    } catch (error) {
      addToast(
        error.message || "An error occurred while clearing the cart.",
        "error"
      );
    }
  };

  const clearCart = async () => {
    if (!selectedCustomer) {
      addToast("Please select a customer before clearing the cart.", "error");
      return;
    }
    setIsDisabled(true)
    setClearCartModalOpen(true);
    setadditionalDiscountAmount("") 
    setadditionaDiscountPercentage("");
  };

  const confirmCheckout = async () => {
    try {
      const csrfToken = getCSRFToken();
      const quotationName = quotationNames[0];
      if (!quotationName) {
        addToast("Quotation name not found.", "error");
        return;
      }

      if (salesAvailable) {
        const bookingEntryName = exbookingEntryName;
        if (!bookingEntryName) {
          addToast("Missing required data for extending the booking.", "error");
          return;
        }

        try {
          setConfirmCheckoutOpen(false);

          const extendResponse = await extendBooking(
            quotationName,
            bookingEntryName,
            csrfToken
          );

          if (extendResponse) {
            addToast("Booking extended successfully", "success");
          }
          setMainCartItems([]);

          const salesOrderName = extendResponse.message.sales_order_name;
          if (salesOrderName) {
            const redirectUrl = `${VITE_PUBLIC_REDIRECT_URL}/${salesOrderName}`;
            window.location.href = redirectUrl;
          } else {
            addToast("Sales order name not found in the response.", "error");
          }
        } catch (error) {
          addToast(
            error.message || "An error occurred while extending the booking.",
            "error"
          );
        }
      } else {
        if (!selectedSalesPerson) {
          addToast("Please select a delivery boy.", "error");
          return;
        }

        try {
          setConfirmCheckoutOpen(false);

          const submitResponse = await CreateSaleOrder(
            quotationName,
            selectedSalesPerson,
            csrfToken
          );

          if (submitResponse.message?.message) {
            addToast(
              "Sales Order and Booking Entry created successfully",
              "success"
            );
            setMainCartItems([]);

            const salesOrderName = submitResponse.message.sales_order_name;
            if (salesOrderName) {
              const redirectUrl = `${VITE_PUBLIC_REDIRECT_URL}/${salesOrderName}`;
              window.location.href = redirectUrl;
            } else {
              addToast("Sales order name not found in the response.", "error");
            }
          } else {
            addToast("Please submit the Quotation first", "error");
          }
        } catch (error) {
          addToast(
            error.message || "An error occurred while processing the checkout.",
            "error"
          );
        }
      }
    } catch (error) {
      addToast("An unexpected error occurred.", "error");
    }
  };

  const confirmToCheckout = async () => {
    if (!selectedCustomer) {
      addToast(
        "Please select a customer before confirming the checkout.",
        "error"
      );
      return;
    }
    setConfirmCheckoutOpen(true);
  };

  useEffect(() => {
    const fetchSalesPersons = async () => {
      try {
        const data = await getSalesPerson();
        setSalesPersons(data.sales_persons || []);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching sales persons:", err);
        setError("Failed to load sales persons.");
        setLoading(false);
      }
    };

    fetchSalesPersons();
  }, []);

  const continueToCheckout = async () => {
    if (!selectedCustomer) {
      addToast(
        "Please select a customer before confirming the checkout.",
        "error"
      );
      return;
    }

    try {
      const csrfToken = getCSRFToken();
      const response = await generateOtp(selectedCustomer, csrfToken);
      if (response.message) {
        addToast("OTP sent successfully", "success");
        setOtpSent(true);
      }
    } catch (error) {
      addToast(
        error.message || "An error occurred while generating OTP.",
        "error"
      );
    }
  };

  const verifyOtp = async () => {
    if (!selectedCustomer) {
      addToast("Please select a customer before verifying OTP.", "error");
      return;
    }
    if (!enteredOtp.trim()) {
      addToast("Please enter the OTP.", "error");
      return;
    }

    try {
      const csrfToken = getCSRFToken();
      const response = await validateOtp(
        selectedCustomer,
        enteredOtp,
        csrfToken
      );
      if (response) {
        addToast(response.message || "OTP verified successfully.", "success");
        setOtpVerified(true);
      }
    } catch {
      addToast("Invalid OTP.", "error");
      setOtpVerified(false);
    }
  };

  const handleOtpChange = (e) => {
    setEnteredOtp(e.target.value);
  };

  // Other functionalities.

  const handleMouseEnter = (itemId) => {
    setHoveredItemId(itemId);
  };

  const handleMouseLeave = () => {
    setHoveredItemId(null);
  };
  

  // const initialTotal = totalAmountCart?.length
  // ? totalAmountCart.reduce((acc, item) => acc + (item.total || 0), 0)
  // : mainCartItems?.length
  // ? mainCartItems.reduce((acc, item) => acc + (item.total || 0), 0)
  // : 0;

  useEffect(() => {
    const initialTotal = totalAmountCart?.length
      ? totalAmountCart.reduce((acc, item) => acc + (item.total || 0), 0)
      : mainCartItems?.length
      ? mainCartItems.reduce((acc, item) => acc + (item.total || 0), 0)
      : 0;

      setDisplayDiscount(initialTotal); // Set the initial total value
  }, [totalAmountCart, mainCartItems]);

  
    
const handleApplyDiscount = async() =>{
  if(!quotationNames.length){
    setGrandTotal(response.message.grand_total)
    addToast("Quotation Name is required to apply discount")
    return
  }

  const quotationName = quotationNames[0]
  const csrfToken = getCSRFToken ();
  setIsDisabled(true);

try{
const response = await updateAdditionalDiscount(
  quotationName,
  additionaDiscountPercentage,
  additionalDiscountAmount,
  csrfToken
);
console.log("Discount response:", response);
const message = response?.message || {};
      const grandTotal = message?.grand_total;

      if (grandTotal === undefined) {
        addToast("Grand total not received from the response.", "error");
        return;
      }

      console.log("Extracted grand_total:", grandTotal);
      if (isNaN(grandTotal)) {
        addToast("Invalid grand total value.", "error");
      } else {
        setGrandTotal(grandTotal); 
        setDisplayDiscount(` ${grandTotal}`)
        addToast(message?.message || "Discount applied successfully.", "success");
      }

    } catch (error) {
      addToast(error.message || "An error occurred while applying discount.", "error");
    } 
  
  };
  

  
  return (
    <div className="max-w-full mx-auto relative w-full px-4 sm:px-0">
      <div className="flex items-center justify-center mb-2">
        <div className="flex items-center justify-center gap-2 w-full">
          <div className="border border-black rounded-xl w-full font-bold sm:w-[80%] md:w-[70%] lg:w-[40%] flex items-center justify-center gap-2 p-2">
            <LuShoppingCart className="w-[20%] h-[5%] text-gray-700" />
            <span>In Cart</span>
          </div>
          {mainCartItems.length > 0 && (
            <div
              onClick={clearCart}
              className="border border-black rounded-xl w-full font-bold sm:w-[80%] md:w-[70%] lg:w-[40%] flex items-center justify-center gap-2 p-2 cursor-pointer"
            >
              <div className="text-gray-700">Clear Cart</div>
            </div>
          )}
        </div>
      </div>

      <div
        className={`flex-grow overflow-y-auto scrollbar-thin scrollbar-track-yellow-500 ${
          mainCartItems.length === 0 ? "h-[150px]" : "h-[300px]"
        } border border-gray-300 rounded-md`}
      >
        {mainCartItems.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-center text-gray-500">Your cart is empty</p>
          </div>
        ) : (
          <ul className="space-y-2 p-2">
            {mainCartItems.map((item, index) => (
              <li
                key={index}
                className="flex flex-col items-center w-full border-b p // ? mainCartItems.reduce((acc, item) => item.total || 0, 0)
            //   // : 0
            // }`}b-2 last:border-none"
              >
                <div className="flex items-center p-0 border border-[#F5C725] rounded-md mb-1 w-full h-[70px] shadow-md">
                  <div className="bg-[#F5C725] flex items-center justify-center max-w-[100px] w-full h-full rounded-md mr-2.5">
                    <img src={item.image} className="w-auto max-h-[60px]" />
                  </div>
                  <div className="flex flex-col items-start text-[11px] text-[#333] pl-0 w-full">
                    <div className="flex justify-between w-full items-start">
                      <div>
                        <div className="flex items-baseline gap-1.5 text-[12px] font-normal">
                          <strong>{item.brand}</strong>
                          {item.item_name}
                        </div>
                        <p className="mt-[5px]">
                          Quantity: <strong>{item.quantity}</strong>
                        </p>
                        <p>
                          Amount: <strong>Rs {item.amount}</strong>
                        </p>
                      </div>
                      {item.bundleItems &&
                        Array.isArray(item.bundleItems) &&
                        item.bundleItems.length > 0 && (
                          <button
                            onMouseEnter={() => handleMouseEnter(index)}
                            onMouseLeave={() => handleMouseLeave(index)}
                            className="text-sm text-[#333]"
                          >
                            {hoveredItemId === index ? (
                              <IoIosArrowUp />
                            ) : (
                              <IoIosArrowDown />
                            )}
                          </button>
                        )}

                      {item.subitems &&
                        Array.isArray(item.subitems) &&
                        item.subitems.length > 0 && (
                          <button
                            onMouseEnter={() => handleMouseEnter(index)}
                            onMouseLeave={() => handleMouseLeave(index)}
                            className="text-sm text-[#333]"
                          >
                            {hoveredItemId === index ? (
                              <IoIosArrowUp />
                            ) : (
                              <IoIosArrowDown />
                            )}
                          </button>
                        )}
                    </div>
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
                          className="flex items-center justify-between border border-[#F5C725] rounded-md mb-0.5 h-auto w-full min-w-[370px]"
                        >
                          <div className="bg-[#F5C725] flex items-center justify-center w-[80px] h-[35px] rounded-sm mr-2.5">
                            <i>
                              <LuImage />
                            </i>
                          </div>
                          <span className="flex-grow text-[12px] text-[#333] pl-0 text-left font-semibold">
                            {bundleItem.bundle_item_name}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                {item.subitems &&
                  Array.isArray(item.subitems) &&
                  item.subitems.length > 0 &&
                  hoveredItemId === index && (
                    <div>
                      {item.subitems.map((bundleItem, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between border border-[#F5C725] rounded-md mb-0.5 h-auto w-full min-w-[340px]"
                        >
                          <div className="bg-[#F5C725] flex items-center justify-center w-[80px] h-[35px] rounded-sm mr-2.5">
                            <i>
                              <LuImage />
                            </i>
                          </div>
                          <span className="flex-grow text-[12px] text-[#333] pl-0 text-left font-semibold">
                            {bundleItem.item_name}
                          </span>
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
        <h5 className="text-black text-sm md:text-base">Discount Amount</h5>
        {/* <input
            type="text"
            className={`bg-[#4B5150] h-8 p-2 rounded-md w-full text-white text-sm ${
              isDisabled.isAddDiscount ? "opacity-50 cursor-not-allowed" : ""
            }`}
            placeholder="0.00"
            value={additionalDiscountAmount}
            disabled = {isAddDiscount}
            onFocus={()=>setAddPercentage(true)}
            onBlur={()=>setAddPercentage(false)}
            onChange={(e)=>setadditionalDiscountAmount(e.target.value)}
          />
         <h5 className="text-black text-sm md:text-base">Discount Percentage</h5>
        <input
            type="text"
            className={`bg-[#4B5150] h-8 p-2 rounded-md w-full text-white text-sm ${
              isDisabled,isAddPercentage ? "opacity-50 cursor-not-allowed" : ""
            }`}
            placeholder="0.00"
            value={additionaDiscountPercentage}
            disabled = {isAddPercentage}
            onFocus={()=>setAddDiscount(true)}
            onBlur={()=>setAddDiscount(false)}
            onChange={(e)=>setadditionaDiscountPercentage(e.target.value)}
          /> */}


          <input
          type="text"
          className={`bg-[#4B5150] h-8 p-2 rounded-md w-full text-white text-sm ${
            isDisabled || isAddDiscount ? "opacity-50 cursor-not-allowed" : ""
          }`}
          placeholder="0.00"
          value={additionalDiscountAmount}
          disabled={isAddDiscount || isDisabled}
          onFocus={() => setAddPercentage(true)}
          onBlur={() => setAddPercentage(false)}
          onChange={(e) => setadditionalDiscountAmount(e.target.value)}
        />

      <h5 className="text-black text-sm md:text-base">Discount Percentage</h5>

      <input
        type="text"
        className={`bg-[#4B5150] h-8 p-2 rounded-md w-full text-white text-sm ${
          isDisabled||isAddPercentage ? "opacity-50 cursor-not-allowed" : ""
        }`}
        placeholder="0.00"
        value={additionaDiscountPercentage}
        disabled={isAddPercentage || isDisabled}
        onFocus={() => setAddDiscount(true)}
        onBlur={() => setAddDiscount(false)}
        onChange={(e) => setadditionaDiscountPercentage(e.target.value)}
      />


           <button  onClick={handleApplyDiscount} className={`mt-2 px-2 w-full py-1 bg-[#F5C725] text-grey rounded-lg hover:bg-yellow-500 ${
            isDisabled ? "opacity-50 cursor-not-allowed" : ""
          }`}
          disabled={isDisabled}>
                Apply Discount
              </button>
          <input
            type="text"
            className="bg-[#4B5150] h-8 p-2 rounded-md w-full text-white text-sm"
            placeholder="Total"
            value={`Total: Rs ${displayDiscount}`}
            readOnly
          />

          <h5 className="text-black text-sm md:text-base">Delivery Boy</h5>
          <div className="relative">
            <button
              onClick={() => setShowCustomDropdown(!showCustomDropdown)}
              className="bg-[#4B5150] p-1 h-8 rounded-md w-full flex items-center justify-between"
            >
              <span className="text-white text-sm">{selectedSalesPerson}</span>
              <PiCaretUpDownLight fill="yellow" />
            </button>

            {showCustomDropdown && (
              <div className="mt-2 space-y-2">
                {loading ? (
                  <div className="text-gray-400 text-sm">Loading...</div>
                ) : error ? (
                  <div className="text-red-500 text-sm">{error}</div>
                ) : salesPersons.length > 0 ? (
                  salesPersons.map((person, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between h-14 bg-[#4B5150] rounded-md shadow-lg p-2 cursor-pointer"
                      onClick={() => {
                        setSelectedSalesPerson(person.sales_person_name);
                        setShowCustomDropdown(false); // Close dropdown after selection
                      }}
                    >
                      <IoMdPerson className="bg-white border rounded-xl h-8 w-8" />
                      <div className="flex flex-col">
                        <span className="text-yellow-500 text-xs sm:text-sm">
                          {person.sales_person_name}
                        </span>
                        <span className="text-yellow-500 text-xs sm:text-sm">
                          {`${person.sales_person_name.toLowerCase()}@gmail.com`}
                        </span>
                      </div>
                      <MdLocalPhone fill="yellow" />
                    </div>
                  ))
                ) : (
                  <div className="text-gray-400 text-sm">
                    No sales persons found.
                  </div>
                )}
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
            // value={`Tax: ${
            //   totalAmountCart?.length
            //     ? totalAmountCart.reduce((acc, item) => item.tax || 0, 0)
            //     : 0
            //   // ? mainCartItems.reduce((acc, item) => item.total || 0, 0)
            //   // : 0
            // }`}
          />
        </div>

        <div className="mt-4 flex flex-col gap-3">
          <button
            disabled={!quotationNames[0]}
            onClick={continueToCheckout}
            className={`h-8 p-2 text-sm font-semibold rounded-md text-white 
              ${
                quotationNames[0]
                  ? "bg-[#4B5150] hover:bg-yellow-500"
                  : "bg-gray-400 cursor-not-allowed"
              }
            `}
          >
            Continue to Checkout
          </button>

          <div className="flex flex-col sm:flex-row gap-3 items-center">
            <div className="relative flex w-full">
              <input
                type="text"
                className="bg-[#4B5150] p-2 h-8 rounded-md w-full pr-24 text-white text-sm"
                placeholder="Enter OTP"
                value={enteredOtp}
                onChange={handleOtpChange}
              />
              <button
                onClick={verifyOtp}
                disabled={!isOtpSent}
                className={`h-8 w-1/3 rounded-md absolute right-0 top-0 transform -translate-y-0 ${
                  isOtpSent
                    ? "bg-yellow-500"
                    : "bg-gray-300 text-gray-600 cursor-not-allowed"
                }`}
              >
                Verify
              </button>
            </div>
          </div>

          <button
            onClick={confirmToCheckout}
            className={`mt-4 px-4 py-2 rounded-md ${
              isOtpVerified
                ? "bg-green-500 text-white"
                : "bg-gray-300 text-gray-600 cursor-not-allowed"
            }`}
            disabled={!isOtpVerified} // Disable if OTP not verified
          >
            Confirm to Checkout
          </button>

          <QuotationSubmitModal
            isOpen={isClearCartModalOpen}
            onClose={() => setClearCartModalOpen(false)}
            onConfirm={confirmClearCart}
            onDelete={deleteClearCart}
            title="Clear Cart"
            message="Do you want to save this inquiry?"
          />

          <ConfirmCheckoutModal
            isOpen={isCheckoutModalOpen}
            onClose={() => setCheckoutModalOpen(false)}
            onConfirm={proceedCheckout}
            title="Confirm Checkout"
            message="Do you want to proceed with the checkout?"
            cancelMessage="Cancel"
            confirmMessage="Confirm"
          />

          <ConfirmCheckoutModal
            isOpen={isConfirmCheckoutOpen}
            onClose={() => setConfirmCheckoutOpen(false)}
            onConfirm={confirmCheckout}
            title="Confirm Checkout"
            message="Do you want to proceed with the checkout?"
            cancelMessage="Cancel"
            confirmMessage="Confirm"
          />
        </div>
      </div>
    </div>
  );
}

export default RentalCart;
