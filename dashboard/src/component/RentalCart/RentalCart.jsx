import React, { useState, useEffect, useRef } from "react";
import { IoIosArrowDown, IoIosArrowUp, IoMdPerson } from "react-icons/io";
import { MdLocalPhone, MdDelete } from "react-icons/md";
import { TiDelete } from "react-icons/ti";
import axios from "axios";
import { PiCaretUpDownLight } from "react-icons/pi";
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
import {
  VITE_PUBLIC_REDIRECT_URL,
  VITE_PUBLIC_SINGLE_CART,
  VITE_PUBLIC_SALE_INVOICE_URL,
} from "../../../../constants.js";

function RentalCart({
  mainCartItems,
  setMainCartItems,
  selectedCustomer,
  quotationNames,
  addToast,
  totalAmountCart,
  settotalAmountCart,
  exbookingEntryName,
  salesAvailable,
  setQuotationNames,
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
  const [additionalDiscountPercentage, setadditionalDiscountPercentage] =
    useState("");
  const [additionalDiscountAmount, setadditionalDiscountAmount] = useState("");
  const [grandTotal, setGrandTotal] = useState(null);
  const [displayDiscount, setDisplayDiscount] = useState(0);
  const [isDisabled, setIsDisabled] = useState(false);
  const [isAddDiscount, setAddDiscount] = useState(false);
  const [isAddPercentage, setAddPercentage] = useState(false);
  const [expandedItemId, setExpandedItemId] = useState(null);
  const [isCheckoutStarted, setIsCheckoutStarted] = useState(false);
  const [timer, setTimer] = useState(0);
  const timerRef = useRef(null);

  // API Functionalities.
  
  const getCSRFToken = () => {
    return window.csrf_token;
  };

  const toggleSubitems = (index) => {
    if (expandedItemId === index) {
      setExpandedItemId(null); 
    } else {
      setExpandedItemId(index);
    }
  };

  const deleteClearCart = async () => {
    try {
      setClearCartModalOpen(false);
      const csrfToken = getCSRFToken();
      const deleteResponse = await deleteQuotation(selectedCustomer, csrfToken);
      if (deleteResponse.message?.success) {
        setQuotationNames([]);
        setMainCartItems([]);
        addToast("Cart Cleared successfully", "success");
        settotalAmountCart([]);
        setadditionalDiscountAmount("");
        setadditionalDiscountPercentage("");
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
        setQuotationNames([]);
        setadditionalDiscountAmount("");
        setadditionalDiscountPercentage("");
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
    // setIsDisabled(true);
    setClearCartModalOpen(true);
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

          // const salesOrderName = extendResponse.message.sales_order_name;
          const salesInvoiceName = extendResponse.message.sales_invoice_name; //redirect to sales invoice
          if (salesInvoiceName) {
            const redirectUrl = `${VITE_PUBLIC_SALE_INVOICE_URL}/${salesInvoiceName}`;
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
            // const salesInvoiceName = submitResponse.message.sales_invoice_name;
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
        setIsCheckoutStarted(true);
        setTimer(120);

        timerRef.current = setInterval(() => {
          setTimer((prev) => {
            if (prev <= 1) {
              clearInterval(timerRef.current);
              setIsCheckoutStarted(false); // Re-enable button only if OTP is NOT verified
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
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

  // const handleDelete = async (item, isSubitem = false) => {
  //   console.log("hai")
  //   console.log("ancjl",mainCartItems)
  //   let itemsToDelete = [];

  //   if (isSubitem) {

  //     itemsToDelete = [{ rental_item_id: item.bundle_item_code, isSubitem: true }];
  //     console.log(itemsToDelete,"items to delte subitems")
  //   } else {

  //     const bundleItemCodes = item.bundleItems?.map(subItem => subItem.bundle_item_code) || [];
  //     itemsToDelete = [
  //       { rental_item_id: item.id, isSubitem: false },
  //       ...bundleItemCodes.map(code => ({ rental_item_id: code, isSubitem: true }))
  //     ];
  //     console.log("bundleitem to delete",itemsToDelete)
  //   }

  //   if (itemsToDelete.length > 0) {
  //       try {
  //           const csrfToken = getCSRFToken();
  //           const response = await axios.post(
  //               VITE_PUBLIC_SINGLE_CART,
  //               { customer: selectedCustomer, itemsToDelete },
  //               { headers: { "X-Frappe-CSRF-Token": csrfToken,"Content-Type": "application/json", "Accept": "application/json"} }

  //           );
  //           console.log("response",response)

  //           if (response.status === 200) {
  //               let updatedCart;

  //               if (isSubitem) {
  //                   updatedCart = mainCartItems.map(cartItem => {
  //                       if (cartItem.bundleItems?.some(subItem => subItem.bundle_item_code === item.bundle_item_code)) {
  //                           return {
  //                               ...cartItem,
  //                               bundleItems: cartItem.bundleItems.filter(subItem => subItem.bundle_item_code !== item.bundle_item_code)
  //                           };
  //                       }
  //                       return cartItem;
  //                   });
  //               } else {
  //                   // Remove main item and all its subitems
  //                   updatedCart = mainCartItems.filter(cartItem =>
  //                       !itemsToDelete.some(deletedItem => deletedItem.rental_item_id === cartItem.id)
  //                   );
  //               }

  //               setMainCartItems(updatedCart);
  //               console.log(mainCartItems,":knfjqeh")
  //               // console.log("Deleted:", item.bundle_item_code || item.name, "individually from frontend & backend");
  //           } else {
  //               // console.error(" Backend deletion failed:", response.data.message);
  //           }
  //       } catch (error) {
  //           // console.error("Error sending delete request:", error);
  //       }
  //   } else {
  //       // console.log("No matching item found for deletion!");
  //   }
  // };

  const handleDelete = async (item, isSubitem = false) => {
    let itemsToDelete = [];
    console.log(item.rental_item_id);
    console.log(item);
    if (isSubitem) {
      itemsToDelete = [
        {
          rental_item_id: item.bundle_item_code || item.rental_item_id,
          isSubitem: true,
        },
      ];
      console.log(itemsToDelete, "items to delete subitems");
    } else {
      // const bundleItemCodes = item.bundleItems?.map(subItem => subItem.bundle_item_code || item.rental_item_id) || [];
      // itemsToDelete = [
      //     { rental_item_id: item.id || item.rental_item_id, isSubitem: false },
      //     ...bundleItemCodes.map(code => ({ rental_item_id: code, isSubitem: true }))
      // ];
      itemsToDelete = [
        { rental_item_id: item.id || item.rental_item_id, isSubitem: false },
      ];

      // Collect subitems from `subitems` array if it exists
      if (item.subitems && Array.isArray(item.subitems)) {
        item.subitems.forEach((subitem) => {
          itemsToDelete.push({
            rental_item_id: subitem.rental_item_id,
            isSubitem: true,
          });
        });
      }

      // Collect bundle item codes from `bundleItems` array if it exists
      const bundleItemCodes =
        item.bundleItems?.map(
          (subItem) => subItem.bundle_item_code || item.rental_item_id
        ) || [];
      bundleItemCodes.forEach((code) => {
        itemsToDelete.push({ rental_item_id: code, isSubitem: true });
      });
      console.log("bundle items to delete", itemsToDelete);
    }

    if (itemsToDelete.length > 0) {
      try {
        const csrfToken = getCSRFToken();
        const response = await axios.post(
          VITE_PUBLIC_SINGLE_CART,
          { customer: selectedCustomer, itemsToDelete },
          {
            headers: {
              "X-Frappe-CSRF-Token": csrfToken,
              "Content-Type": "application/json",
              Accept: "application/json",
            },
          }
        );
        console.log("response", response);

        if (response.status === 200) {
          let updatedCart;

          // if (isSubitem) {
          //     updatedCart = mainCartItems.map(cartItem => {
          //         if (cartItem.bundleItems?.some(subItem => subItem.bundle_item_code === item.bundle_item_code || subItem.rental_item_id === item.rental_item_id)) {
          //             return {
          //                 ...cartItem,
          //                 bundleItems: cartItem.bundleItems.filter(subItem =>
          //                     // Remove only the specific subitem that matches the deleted subitem
          //                     !(subItem.bundle_item_code === item.bundle_item_code && subItem.rental_item_id === item.rental_item_id)
          //                 )
          //             };
          //         }
          //         return cartItem;
          //     });
          // }
          if (isSubitem) {
            updatedCart = mainCartItems.map((cartItem) => {
              const hasBundleItems =
                cartItem.bundleItems && Array.isArray(cartItem.bundleItems);
              const hasSubitems =
                cartItem.subitems && Array.isArray(cartItem.subitems);

              if (hasBundleItems || hasSubitems) {
                const updatedItem = { ...cartItem };
                if (hasBundleItems) {
                  updatedItem.bundleItems = cartItem.bundleItems.filter(
                    (subItem) => {
                      return !(
                        (subItem.bundle_item_code &&
                          subItem.bundle_item_code === item.bundle_item_code) ||
                        (subItem.rental_item_id &&
                          subItem.rental_item_id === item.rental_item_id) ||
                        (subItem.id && subItem.id === item.id)
                      );
                    }
                  );
                }
                if (hasSubitems) {
                  updatedItem.subitems = cartItem.subitems.filter((subItem) => {
                    return !(
                      (subItem.bundle_item_code &&
                        subItem.bundle_item_code === item.bundle_item_code) ||
                      (subItem.rental_item_id &&
                        subItem.rental_item_id === item.rental_item_id) ||
                      (subItem.id && subItem.id === item.id)
                    );
                  });
                }

                return updatedItem;
              }
              return cartItem;
            });
          } else {
            updatedCart = mainCartItems.filter(
              (cartItem) =>
                !itemsToDelete.some(
                  (deletedItem) =>
                    deletedItem.rental_item_id === cartItem.id ||
                    deletedItem.rental_item_id === cartItem.rental_item_id
                )
            );
          }

          setMainCartItems(updatedCart);
          console.log(mainCartItems, ": updated cart items");
        } else {
          console.error("Backend deletion failed:", response.data.message);
        }
      } catch (error) {
        console.error("Error sending delete request:", error);
      }
    } else {
      console.log("No matching item found for deletion!");
    }
  };

  useEffect(() => {}, [mainCartItems]);

  useEffect(() => {}, [displayDiscount]);

  useEffect(() => {
    const initialTotal = totalAmountCart?.length
      ? totalAmountCart.reduce((acc, item) => item.total || item.price || 0, 0)
      : mainCartItems?.length
      ? mainCartItems.reduce((acc, item) => item.total || item.price || 0, 0)
      : 0;
    setDisplayDiscount(initialTotal);
  }, [totalAmountCart, mainCartItems]);

  useEffect(() => {
    const initialTotal = mainCartItems.reduce(
      (acc, item) => acc + (item.amount || item.price || 0),
      0
    );
    setDisplayDiscount(initialTotal);
  }, [mainCartItems]);

  const handleApplyDiscount = async () => {
    if (!quotationNames.length) {
      addToast("customer Name is required to apply discount", "error");
      return;
    }
    console.log("quotationNames", quotationNames);
    if (!additionalDiscountPercentage && !additionalDiscountAmount) {
      addToast("Please enter a discount amount or percentage.", "error");
      return;
    }

    // const quotationName = quotationNames[0];
    const quotationName =
      quotationNames.length > 1
        ? quotationNames[quotationNames.length - 1]
        : quotationNames[0];

    const csrfToken = getCSRFToken();
    setIsDisabled(true);

    try {
      console.log("Sending payload:", {
        quotationName,
        additionalDiscountPercentage,
        additionalDiscountAmount,
        csrfToken,
      });

      const response = await updateAdditionalDiscount(
        quotationName,
        additionalDiscountPercentage,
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
        setDisplayDiscount(grandTotal); // Update the displayed total
        addToast(
          message?.message || "Discount applied successfully.",
          "success"
        );
      }
    } catch (error) {
      console.error("Error applying discount:", error);
      addToast(
        error.message || "An error occurred while applying discount.",
        "error"
      );
    } finally {
      setIsDisabled(false); 
    }
  };

  useEffect(() => {
    if (isOtpVerified) {
      clearInterval(timerRef.current); 
      setTimer(0);
      setIsCheckoutStarted(true); 
    }
  }, [isOtpVerified]);


  return (
    <div className="max-w-full mx-auto relative w-full px-2">
      <div className="flex items-center justify-center mb-3 px-2">
        <div className="flex items-center w-full gap-4">
          <div className="flex items-center gap-2 w-full">
            <LuShoppingCart className="text-gray-700 w-6 h-6" />
            <span className="text-gray-900 font-bold text-xl">In Cart</span>
          </div>

          {mainCartItems.length > 0 && (
            <button
              onClick={clearCart}
              className="bg-[#4B5150] text-white p-1.5 rounded-md shadow-md hover:bg-gray-800 transition-all duration-300"
            >
              <MdDelete className="w-6 h-6" />
            </button>
          )}
        </div>
      </div>

      <div
        className={`flex-grow overflow-y-auto scrollbar-thin scrollbar-track-yellow-500 ${
          mainCartItems.length === 0 ? "h-[150px]" : "h-[250px]"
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
                          Quantity:{" "}
                          <strong>
                            {item.quantity} x {item.price}
                          </strong>
                        </p>
                        <p>
                          Amount: <strong>Rs {item.amount}</strong>
                        </p>
                      </div>

                      {item.bundleItems &&
                        Array.isArray(item.bundleItems) &&
                        item.bundleItems.length > 0 && (
                          // <button
                          //   onMouseEnter={() => handleMouseEnter(index)}
                          //   onMouseLeave={() => handleMouseLeave(index)}
                          //   className="text-sm text-[#333]"
                          // >
                          //   {hoveredItemId === index ? (
                          //     <IoIosArrowUp />
                          //   ) : (
                          //     <IoIosArrowDown />
                          //   )}
                          // </button>

                          <button
                            onClick={() => toggleSubitems(index)}
                            className="text-sm text-[#333]"
                          >
                            {expandedItemId === index ? (
                              <IoIosArrowUp />
                            ) : (
                              <IoIosArrowDown />
                            )}
                          </button>
                        )}

                      {item.subitems &&
                        Array.isArray(item.subitems) &&
                        item.subitems.length > 0 && (
                          // <button
                          //   onMouseEnter={() => handleMouseEnter(index)}
                          //   onMouseLeave={() => handleMouseLeave(index)}
                          //   className="text-sm text-[#333]"
                          // >
                          //   {hoveredItemId === index ? (
                          //     <IoIosArrowUp />
                          //   ) : (
                          //     <IoIosArrowDown />
                          //   )}
                          // </button>

                          <button
                            onClick={() => toggleSubitems(index)}
                            className="text-sm text-[#333]"
                          >
                            {expandedItemId === index ? (
                              <IoIosArrowUp />
                            ) : (
                              <IoIosArrowDown />
                            )}
                          </button>
                        )}
                    </div>
                  </div>
                  <button
                    onClick={() => handleDelete(item)}
                    className="
                            text-red-500 
                            text-lg md:text-xl lg:text-2xl"
                  >
                    <TiDelete />
                  </button>
                </div>
                {item.bundleItems &&
                  Array.isArray(item.bundleItems) &&
                  item.bundleItems.length > 0 &&
                  // hoveredItemId ===
                  expandedItemId === index && (
                    <div>
                      {item.bundleItems.map((bundleItem, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between border border-[#F5C725] rounded-md mb-0.5 h-auto w-full"
                        >
                          <div className="bg-[#F5C725] flex items-center justify-center w-[80px] h-[35px] rounded-sm mr-2.5">
                            <i>
                              <LuImage />
                            </i>
                          </div>
                          <span className="flex-grow text-[12px] text-[#333] pl-0 text-left font-semibold">
                            {bundleItem.bundle_item_name}
                          </span>
                          <button
                            onClick={() =>
                              handleDelete(bundleItem, true, index)
                            }
                            className="text-red-500 text-lg md:text-xl lg:text-2xl"
                          >
                            <TiDelete />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                {item.subitems &&
                  Array.isArray(item.subitems) &&
                  item.subitems.length > 0 &&
                  // hoveredItemId ===
                  expandedItemId === index && (
                    <div>
                      {item.subitems.map((bundleItem, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between border border-[#F5C725] rounded-md mb-0.5 h-auto w-full min-w-[300px]"
                        >
                          <div className="bg-[#F5C725] flex items-center justify-center w-[80px] h-[35px] rounded-sm mr-2.5">
                            <i>
                              <LuImage />
                            </i>
                          </div>
                          <span className="flex-grow text-[12px] text-[#333] pl-0 text-left font-semibold">
                            {bundleItem.item_name}
                          </span>
                          <button
                            onClick={() =>
                              handleDelete(bundleItem, true, index)
                            }
                            className="text-red-500 text-lg md:text-xl lg:text-2xl"
                          >
                            <TiDelete />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="mt-4 border border-yellow-500 p-4 rounded-md max-h-96 overflow-y-auto">
        <div className="grid grid-cols-1 gap-2">
          <h5 className="text-black text-sm md:text-base">Discount Amount</h5>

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

          <h5 className="text-black text-sm md:text-base">
            Discount Percentage
          </h5>

          <input
            type="text"
            className={`bg-[#4B5150] h-8 p-2 rounded-md w-full text-white text-sm ${
              isDisabled || isAddPercentage
                ? "opacity-50 cursor-not-allowed"
                : ""
            }`}
            placeholder="0.00"
            value={additionalDiscountPercentage}
            disabled={isAddPercentage || isDisabled}
            onFocus={() => setAddDiscount(true)}
            onBlur={() => setAddDiscount(false)}
            onChange={(e) => setadditionalDiscountPercentage(e.target.value)}
          />

          <button
            onClick={handleApplyDiscount}
            className={`mt-2 px-2 w-full py-1 bg-[#F5C725] text-grey rounded-lg hover:bg-yellow-500 ${
              isDisabled ? "opacity-50 cursor-not-allowed" : ""
            }`}
            disabled={isDisabled}
          >
            Apply Discount
          </button>
          <input
            type="text"
            className="bg-[#4B5150] h-8 p-2 rounded-md w-full text-white text-sm"
            placeholder="Total"
            // value={`Total: Rs ${displayDiscount ?? 0}`}
            value={`Total: Rs ${
              typeof displayDiscount === "number"
                ? displayDiscount.toFixed(2)
                : 0
            }`}
            readOnly
          />

          <h5 className="text-black text-sm md:text-base">Delivery Boy</h5>
          <div className="relative">
            <button
              onClick={() => setShowCustomDropdown(!showCustomDropdown)}
              className="bg-[#4B5150] p-1 h-8 rounded-md w-full flex items-center justify-between"
              placeholder="Select a delivery boy"
            >
              <span className="text-white text-sm">
                {selectedSalesPerson || "Select a delivery boy"}
              </span>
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
                        setShowCustomDropdown(false);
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
            disabled={!quotationNames[0] || isCheckoutStarted}
            onClick={continueToCheckout}
            className={`h-8 p-2 text-sm font-semibold rounded-md text-white 
              ${
                !quotationNames[0] || isCheckoutStarted
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-[#4B5150] hover:bg-yellow-500"
              }
            `}
          >
            Continue to Checkout
          </button>
          {isCheckoutStarted && !isOtpVerified && (
            <p className="text-sm text-gray-600">
              Resend after {timer} seconds
            </p>
          )}

          <div className="flex flex-col sm:flex-row gap-3 items-center">
            <div className="relative flex w-full">
              <input
                type="text"
                className="bg-[#4B5150] p-2 h-8 rounded-md w-full pr-24 text-white text-sm"
                placeholder="Enter OTP"
                value={enteredOtp}
                onChange={handleOtpChange}
                disabled={isOtpVerified}
              />
              <button
                onClick={verifyOtp}
                disabled={!isOtpSent || isOtpVerified}
                className={`h-8 w-1/3 rounded-md absolute right-0 top-0 transform -translate-y-0 ${
                  isOtpVerified
                    ? "bg-green-500 text-white cursor-not-allowed"
                    : isOtpSent
                    ? "bg-yellow-500"
                    : "bg-gray-300 text-gray-600 cursor-not-allowed"
                }`}
              >
                {isOtpVerified ? "Verified" : "Verify"}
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
            disabled={!isOtpVerified}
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
