import axios from "axios";
import {
  VITE_PUBLIC_ITEM_URL,
  VITE_PUBLIC_PRICE_LIST_QTY_URL,
  VITE_PUBLIC_CART_URL,
  VITE_PUBLIC_CUSTOMER_BASE_API,
  VITE_PUBLIC_RETURN_QTY_URL,
  VITE_PUBLIC_AVAIL_ITEM,
  VITE_PUBLIC_BOOKING_ENTRY_DATA,
  VITE_PUBLIC_CANCEL_BOOKING,
  VITE_PUBLIC_EXTEND_BOOKING,
  VITE_PUBLIC_FINANCIAL_BOOKING_DATA,
  VITE_PUBLIC_RETURN_BOOKING,
  VITE_PUBLIC_ADDITONAL_DISCOUNT,
  VITE_PUBLIC_SINGLE_CART,
  VITE_PUBLIC_SEARCH_ITEM,
  VITE_PUBLIC_CREATE_PAYMENT_ENTRY,
  VITE_PUBLIC_ITEM_WAREHOUSE
} from "../../../constants";

// API for fetching CameraList Items.
export const getCameraList = async (params) => {
  try {
    const response = await axios.get(`${VITE_PUBLIC_ITEM_URL}.get_item_list`, {
      params,
    });

    if (response.data && response.data.message) {
      return response.data.message;
    }
    throw new Error("Invalid API response");
  } catch (error) {
    console.error("Error fetching item list:", error);
    throw error;
  }
};

export const getServiceItem = async () => {
  try {
    const response = await axios.get(
      `${VITE_PUBLIC_RETURN_BOOKING}.get_items_by_group`
    );

    if (response.data && response.data.message) {
      return response.data.message.data;
    }

    throw new Error("Invalid API response");
  } catch (error) {
    console.error("Error fetching service items:", error);
    throw error;
  }
};

export const getWarehouseList = async () => {
  try {
    const response = await axios.get(
      `${VITE_PUBLIC_RETURN_BOOKING}.get_filtered_warehouses`
    );

    if (response.data && response.data.message) {
      return response.data.message.warehouses;
    }
    throw new Error("Invalid API response");
  } catch (error) {
    console.error("Error fetching warehouse data:", error);
    throw error;
  }
};

export const searchItems = async (query, priceList) => {
  try {
    const response = await axios.get(`${VITE_PUBLIC_SEARCH_ITEM}.search`, {
      params: { name: query, price_list: priceList },
    });

    if (response.data && response.data.message) {
      return response.data.message;
    }
    throw new Error("Invalid API response");
  } catch (error) {
    console.error("Error fetching search results:", error);
    throw error;
  }
};

export const getRetunedItemStatus = async (bookingEntryId) => {
  try {
    const response = await axios.get(`${VITE_PUBLIC_ITEM_WAREHOUSE}.get_rental_items_status`, {
      params: { booking_entry_id: bookingEntryId},
    });

    if (response.data && response.data.message) {
      return response.data.message;
    }
    throw new Error("Invalid API response");
  } catch (error) {
    console.error("Error fetching rented items:", error);
    throw error;
  }
};



export const getItemAvailability = async (startDatetime, endDatetime) => {
  try {
    const response = await axios.get(
      `${VITE_PUBLIC_AVAIL_ITEM}.get_item_availability`,
      {
        params: { start_datetime: startDatetime, end_datetime: endDatetime },
      }
    );

    if (response.data && response.data["total items"]) {
      return response.data["total items"];
    }
    throw new Error("Invalid API response");
  } catch (error) {
    console.error("Error fetching item availability:", error);
    throw error;
  }
};

export const getReservedBookingEntryData = async (
  itemName,
  fromDatetime,
  actualDatetime
) => {
  try {
    const response = await axios.get(
      `${VITE_PUBLIC_BOOKING_ENTRY_DATA}.get_reserved_booking_entries_by_items`,
      {
        params: {
          item_names: JSON.stringify(itemName),
          rental_from_date: fromDatetime,
          actual_to_date: actualDatetime,
        },
      }
    );

    if (
      response.data &&
      response.data.message &&
      response.data.message.status === "success"
    ) {
      return response.data.message.data; // Return the correct nested data
    }
    throw new Error("Invalid API response");
  } catch (error) {
    console.error("Error fetching item availability:", error);
    throw error;
  }
};

export const getBeWithFinancialDetails = async () => {
  try {
    const response = await axios.get(
      `${VITE_PUBLIC_FINANCIAL_BOOKING_DATA}.get_booking_entries_with_financial_details`
    );
    return response.data.message;
  } catch (error) {
    console.error("Error fetching Financial Details:", error);
    throw error;
  }
};

export const getBookingEntryStatus = async () => {
  try {
    const response = await axios.get(
      `${VITE_PUBLIC_FINANCIAL_BOOKING_DATA}.get_booking_entry_status`
    );
    return response.data.message;
  } catch (error) {
    console.error("Error fetching Financial Details:", error);
    throw error;
  }
};


// export const getFilteredBeByCustomer = async (customerName) => {
//   try {
//     const response = await axios.get(
//       `${VITE_PUBLIC_CUSTOMER_FILTER_IN_BE}.get_booking_entries_with_financial_details`,
//       { customer: customerName }
//     );
//     return response.data.message;
//   } catch (error) {
//     console.error("Error fetching Financial Details:", error);
//     throw error;
//   }
// };

// API for fetching Categories.
export const getCategories = async () => {
  try {
    const response = await axios.get(`${VITE_PUBLIC_ITEM_URL}.get_item_groups`);
    return response.data.message;
  } catch (error) {
    console.error("Error fetching categories:", error);
    throw error;
  }
};

export const getSalesPerson = async () => {
  try {
    const response = await axios.get(
      `${VITE_PUBLIC_CART_URL}.get_sales_persons`
    );
    return response.data.message;
  } catch (error) {
    console.error("Error fetching categories:", error);
    throw error;
  }
};

// API for fetching Brands
export const getBrands = async () => {
  try {
    const response = await axios.get(`${VITE_PUBLIC_ITEM_URL}.get_item_brands`);
    return response.data.message;
  } catch (error) {
    console.error("Error fetching brands:", error);
    throw error;
  }
};

export const getPriceLists = async () => {
  try {
    const response = await axios.get(`${VITE_PUBLIC_ITEM_URL}.get_price_lists`);
    return response.data.message;
  } catch (error) {
    console.error("Error fetching price lists:", error);
    throw error;
  }
};

export const getProductBundleList = async () => {
  try {
    const response = await axios.get(
      `${VITE_PUBLIC_ITEM_URL}.get_product_bundle_list`
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching product bundle", error);
    throw error;
  }
};

export const getCustomerLists = async () => {
  try {
    const response = await axios.get(
      `${VITE_PUBLIC_CUSTOMER_BASE_API}.customer_list`
    );
    return response.data.customers;
  } catch (error) {
    console.error("Error fetching price lists:", error);
    throw error;
  }
}; 

export const getItemWarehouse = async () => {
  try {
    const response = await axios.get(
      `${VITE_PUBLIC_ITEM_WAREHOUSE}.item_qty_in_warehouse`
    );
    return response.data.data;
  } catch (error) {
    console.error("Error fetching Item warehouse:", error);
    throw error;
  }
}

export const getUserWarehouse = async () => {
  try {
    const response = await axios.get(
      `${VITE_PUBLIC_ITEM_WAREHOUSE}.get_user_default_warehouse`
    );
    return response.data.message;
  } catch (error) {
    console.error("Error fetching user warehouse:", error);
    throw error;
  }
}

export const getPriceListQty = async (
  item_code,
  price_list,
  pickup_date,
  return_date
) => {
  try {
    const queryParams = new URLSearchParams({
      item_code,
      price_list,
      pickup_date,
      return_date,
    });
  
    const csrfToken = document.cookie
      .split(";")
      .find((row) => row.trim().startsWith("csrftoken="));
    if (csrfToken) {
      // const token = csrfToken.split("=")[1];
      // console.log("CSRF token found:", token);
    } else {
      console.warn("CSRF token not found.");
    }
    const response = await axios.get(
      `${VITE_PUBLIC_PRICE_LIST_QTY_URL}?${queryParams.toString()}`
    );
    return response.data;
  } catch (error) {
    console.error(
      "Error fetching price list quantity:",
      error.response?.data || error.message
    );
    if (error.response?.data) {
      console.error("Backend error details:", error.response.data);
    }
    throw error;
  }
};

export const gettQtyReturn = async (
  item_code,
  price_list,
  pickup_date,
  actual_return_date
) => {
  try {
    const queryParams1 = new URLSearchParams({
      item_code,
      price_list,
      pickup_date,
      actual_return_date,
    });

    const csrfToken = document.cookie
      .split(";")
      .find((row) => row.trim().startsWith("csrftoken="));
    if (csrfToken) {
      // const token = csrfToken.split("=")[1];
      // console.log("CSRF token found:", token);
    } else {
      console.warn("CSRF token not found.");
    }

    const response = await axios.get(
      `${VITE_PUBLIC_RETURN_QTY_URL}?${queryParams1.toString()}`
    );
    return response.data;
  } catch (error) {
    console.error(
      "Error fetching price list quantity:",
      error.response?.data || error.message
    );
    if (error.response?.data) {
      console.error("Backend error details:", error.response.data);
    }
    throw error;
  }
};

export const createQuotation = async (
  customer,
  booking_details,
  quantity = 0,
  custom_rental_from_date,
  custom_rental_to_date,
  custom_actual_to_date,
  csrfToken
) => {
  try {
    const payload = {
      customer,
      booking_details: JSON.stringify(booking_details),
      quantity,
      custom_rental_from_date,
      custom_rental_to_date,
      custom_actual_to_date,
    };

    const response = await axios.post(
      `${VITE_PUBLIC_CART_URL}.create_quotation`,
      payload,
      {
        headers: {
          "Content-Type": "application/json",
          "X-Frappe-CSRF-Token": csrfToken,
        },
      }
    );

    const message = response.data?.message;

    if (!message) {
      throw new Error("Quotation name not found in the API response.");
    }

    return message;
  } catch (error) {
    console.error(
      "Error creating quotation:",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const extendBooking = async (
  quotationName,
  bookingEntryName,
  csrfToken
) => {
  try {
    const payload = {
      quotation_name: quotationName,
      booking_entry_id: bookingEntryName,
    };

    const response = await axios.post(
      `${VITE_PUBLIC_EXTEND_BOOKING}.process_quotation`,
      payload,
      {
        headers: {
          "Content-Type": "application/json",
          "X-Frappe-CSRF-Token": csrfToken,
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error(
      "Error extend booking:",
      error.response?.data?.message || "Failed to extend booking"
    );
    throw error;
  }
};

export const cancelBookingEntries = async (selectedRows, csrfToken) => {
  try {
    const response = await axios.post(
      `${VITE_PUBLIC_CANCEL_BOOKING}.cancel_multiple_booking_entries`,
      { booking_entry_names: selectedRows },
      {
        headers: {
          "Content-Type": "application/json",
          "X-Frappe-CSRF-Token": csrfToken,
        },
      }
    );

    const message = response.data?.message;

    if (!message) {
      throw new Error("Cancel booking API did not return a valid message.");
    }

    return message;
  } catch (error) {
    console.error(
      "Error canceling booking entries:",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const extendBookingAvailability = async (
  bookingId,
  newToDate,
  csrfToken
) => {
  try {
    const response = await axios.post(
      `${VITE_PUBLIC_EXTEND_BOOKING}.extend_bookings_availability`,
      { booking_id: bookingId, new_to_date: newToDate },
      {
        headers: {
          "Content-Type": "application/json",
          "X-Frappe-CSRF-Token": csrfToken,
        },
      }
    );

    return response.data.availability;
  } catch (error) {
    console.error("Error checking booking availability:", error);
    throw error;
  }
};

export const getCustomerDraftQuotations = async (customerName) => {
  const response = await fetch(
    `${VITE_PUBLIC_CART_URL}.get_customer_draft_quotations?customer_name=${customerName}`
  );
  if (!response.ok) {
    throw new Error("Failed to fetch quotations");
  }
  return await response.json();
};

export const deleteQuotation = async (customer, csrfToken) => {
  try {
    const delete_cart = {
      customer,
    };
    const response = await axios.post(
      `${VITE_PUBLIC_CART_URL}.delete_quotation`,
      delete_cart,
      {
        headers: {
          "Content-Type": "application/json",
          "X-Frappe-CSRF-Token": csrfToken,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error deleting quotation:", error);
    throw new Error(
      error.response?.data?.message || "Failed to delete quotation"
    );
  }
};

export const submitQuotation = async (
  quotationName,
  salesPerson,
  csrfToken
) => {
  try {
    const payload = {
      quotation_name: quotationName,
      sales_person: salesPerson,
    };
    const response = await axios.post(
      `${VITE_PUBLIC_CART_URL}.create_sales_order_and_booking_entry`,
      payload,
      {
        headers: {
          "Content-Type": "application/json",
          "X-Frappe-CSRF-Token": csrfToken,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error submitting quotation:", error);
    throw new Error(
      error.response?.data?.message || "Failed to submit quotation"
    );
  }
};

export const submitQuotationWithoutBooking = async (
  quotationName,
  csrfToken
) => {
  try {
    const payload = { quotation_name: quotationName };
    const response = await axios.post(
      `${VITE_PUBLIC_CART_URL}.submit_quotation_without_booking`,
      payload,
      {
        headers: {
          "Content-Type": "application/json",
          "X-Frappe-CSRF-Token": csrfToken,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error submitting quotation:", error);
    throw new Error(
      error.response?.data?.message || "Failed to submit quotation"
    );
  }
};

export const CreateSaleOrder = async (
  quotationName,
  salesPerson,
  csrfToken
) => {
  try {
    const payload = {
      quotation_name: quotationName,
      sales_person: salesPerson,
    };
    const response = await axios.post(
      `${VITE_PUBLIC_CART_URL}.submit_and_create_sales_order_booking`,
      payload,
      {
        headers: {
          "Content-Type": "application/json",
          "X-Frappe-CSRF-Token": csrfToken,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error submitting quotation:", error);
    throw new Error(
      error.response?.data?.message || "Failed to submit quotation"
    );
  }
};


export const createPaymentEntry = async (bookingEntryId, csrfToken) => {
  try {
    const response = await axios.post(
      `${VITE_PUBLIC_CREATE_PAYMENT_ENTRY}.create_payment_entry`,
      { booking_id: bookingEntryId},
      {
        headers: {
          "Content-Type": "application/json",
          "X-Frappe-CSRF-Token": csrfToken,
        }
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error creating payment entry:", error);
    throw new Error(
      error.response?.data?.message || "Failed to create payment entry"
    );
  }
}

export const generateOtp = async (customer, csrfToken) => {
  try {
    const payload = { customer };
    const response = await axios.post(
      `${VITE_PUBLIC_CART_URL}.generate_otp`,
      payload,
      {
        headers: {
          "Content-Type": "application/json",
          "X-Frappe-CSRF-Token": csrfToken,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error generating OTP:", error);
    throw new Error(error.response?.data?.message || "Failed to generate OTP");
  }
};

export const validateOtp = async (customer, enteredOtp, csrfToken) => {
  try {
    const payload = { customer, entered_otp: enteredOtp };
    const response = await axios.post(
      `${VITE_PUBLIC_CART_URL}.validate_otp`,
      payload,
      {
        headers: {
          "Content-Type": "application/json",
          "X-Frappe-CSRF-Token": csrfToken,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error validating OTP:", error);
    throw new Error(error.response?.data?.message || "Failed to validate OTP");
  }
};

export const updateAdditionalDiscount = async (
  quotationName,
  additionalDiscountPercentage,
  additionalDiscountAmount,
  csrfToken
) => {
  const data = {
    quotation_name: quotationName,
    additional_discount_percentage: additionalDiscountPercentage,
    additional_discount_amount: additionalDiscountAmount,
  };

  try {
    const response = await axios.post(
      VITE_PUBLIC_ADDITONAL_DISCOUNT, // Use the imported endpoint here
      data,
      {
        headers: {
          "Content-Type": "application/json",
          "X-Frappe-CSRF-Token": csrfToken, // Pass CSRF token if required
        },
      }
    );

    if (response.status === 200) {
      return response.data; // Return the API response data (e.g., updated grand total)
    } else {
      throw new Error(response.data.message || "Error applying discount.");
    }
  } catch (error) {
    console.error("Error applying discount:", error);
    throw error;
  }
};

export const removeCartItem = async (
  quotationName,
  rentalItemId,
  csrfToken
) => {
  try {
    const response = await axios.get(
      `${VITE_PUBLIC_SINGLE_CART}?quotation_name=${encodeURIComponent(
        quotationName
      )}&rental_item_id=${encodeURIComponent(rentalItemId)}`,
      {
        headers: {
          "Content-Type": "application/json",
          "X-Frappe-CSRF-Token": csrfToken,
        },
      }
    );

    if (response.data?.message?.status === "success") {
      return response.data?.message;
    } else {
      throw new Error(response.data?.message || "Failed to remove item.");
    }
  } catch (error) {
    console.error("Error removing cart item:", error);

    if (error.response) {
      throw new Error(error.response.data || "Request failed.");
    } else {
      throw new Error(error.message || "Request failed.");
    }
  }
};

export const rentalReturnBooking = async (
  bookingEntryId,
  additionalCharges = [],
  itemWarehouses = [],
  blackList = false,
  yellowList = false,
  remarks = "",
  itemRemarks = [],
  csrfToken
) => {
  try {
    const payload = {
      booking_entry_id: bookingEntryId,
      additional_charges: additionalCharges,
      item_warehouses: itemWarehouses,
      black_list: blackList ? 1 : 0,
      yellow_list: yellowList ? 1 : 0,
      remarks: remarks,
      item_remarks: itemRemarks,
    };

    const response = await axios.post(
      `${VITE_PUBLIC_RETURN_BOOKING}.rental_return_booking`,
      payload,
      {
        headers: {
          "Content-Type": "application/json",
          "X-Frappe-CSRF-Token": csrfToken,
        },
      }
    );

    return response.data.message;
  } catch (error) {
    console.error("Error processing rental return booking:", error.response?.data || error.message);
    throw error;
  }
};
