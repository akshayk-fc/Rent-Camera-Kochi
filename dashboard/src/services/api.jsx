import axios from 'axios';

const CURRENT_PORT = window.location.port || 80;
const API_BASE_URL = `http://${window.location.hostname}:${CURRENT_PORT}/api/method/rental_management.web_api.items`;
const API_BASE_URL2 = `http://${window.location.hostname}:${CURRENT_PORT}/api/method/rental_management.rental_management.qty_basedon_pricelist.price_list_qty`;
const API_BASE_URL3 = `http://${window.location.hostname}:${CURRENT_PORT}/api/method/rental_management.rental_management.qty_basedon_pricelist.qty_return`;



// API for fetching CameraList Items.
export const getCameraList = async ( params) => {
  try {
    const response = await axios.get(`${API_BASE_URL}.get_item_list`,
      { params }
    );
    return response.data.message;
  } catch (error) {
    console.error("Error fetching item list:", error);
    throw error;
  }
};




// API for fetching Categories.
export const getCategories = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}.get_item_groups`);
    return response.data.message;
  } catch (error) {
    console.error("Error fetching categories:", error);
    throw error;
  }
};

// API for fetching Brands
export const getBrands = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}.get_item_brands`);
    return response.data.message;
  } catch (error) {
    console.error("Error fetching brands:", error);
    throw error;
  }
}

export const getPriceLists = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}.get_price_lists`);
    return response.data.message;
  } catch (error) {
    console.error("Error fetching price lists:", error);
    throw error;
  }
};
//adding getpricelistqty 

export const getPriceListQty = async (item_code, price_list, pickup_date, return_date) => {
  try {
   
    

    const queryParams = new URLSearchParams({
      item_code,
      price_list,
      pickup_date, 
      return_date,
    });

    const csrfToken = document.cookie.split(';').find(row => row.trim().startsWith('csrftoken='));
    if (csrfToken) {
      const token = csrfToken.split('=')[1];
      console.log("CSRF token found:", token);
    } else {
      console.warn("CSRF token not found.");
    }
    console.log("Sending request with data:", {
      item_code,
      price_list,
      pickup_date,
      return_date,
      csrfToken
      
    });
    
    const response = await axios.get(
      `${API_BASE_URL2}?${queryParams.toString()}`,
    );
console.log({response})
    return response.data;
  } catch (error) {
    console.error("Error fetching price list quantity:", error.response?.data || error.message);
    if (error.response?.data) {
      console.error("Backend error details:", error.response.data);
    }
    throw error;
  }
};





export const gettQtyReturn = async (item_code, price_list, pickup_date, actual_return_date) => {
  try {
   
    const queryParams1 = new URLSearchParams({
      item_code,
      price_list,
      pickup_date, 
      actual_return_date,
    });

    const csrfToken = document.cookie.split(';').find(row => row.trim().startsWith('csrftoken='));
    if (csrfToken) {
      const token = csrfToken.split('=')[1];
      console.log("CSRF token found:", token);
    } else {
      console.warn("CSRF token not found.");
    }
    console.log("Sending request with actaul_return   data:", {
      item_code,
      price_list,
      pickup_date,
      actual_return_date,
      csrfToken
      
    });
    
    const response = await axios.get(
      `${API_BASE_URL3}?${queryParams1.toString()}`,
    );
console.log({response})
    return response.data;
  } catch (error) {
    console.error("Error fetching price list quantity:", error.response?.data || error.message);
    if (error.response?.data) {
      console.error("Backend error details:", error.response.data);
    }
    throw error;
  }
};
