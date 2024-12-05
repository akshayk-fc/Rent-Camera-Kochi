import axios from 'axios';

const CURRENT_PORT = window.location.port || 80;
const API_BASE_URL = `https://${window.location.hostname}:${CURRENT_PORT}/api/method/rental_management.web_api.items`;


// API for fetching CameraList Items.
export const getCameraList = async ( params) => {
  try {
    const response = await axios.get(`${API_BASE_URL}.get_item_list`,
      { params },
      console.log(CURRENT_PORT)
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


