import axios from 'axios';

const API_BASE_URL = "http://127.0.0.1:8001/api/method/rental_management.web_api.items";

export const getCameraList = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}.get_item_list`);
    return response.data.message; // Assumes data is in the "message" field
  } catch (error) {
    console.error("Error fetching item list:", error);
    throw error;
  }
};

