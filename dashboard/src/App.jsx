import React, { useState, useEffect } from "react";
import { FrappeProvider } from "frappe-react-sdk";
import SideNav from "./component/Sidenav/SideNav";
import CameraList from "./component/CameraList/CameraList";
import CardList from "./component/CardList";
import Header from "./component/Header/Header";
import RentalCart from "./component/RentalCart/RentalCart";
import { getCategories, getCustomerDraftQuotations, createQuotation } from "./services/api.jsx";

function App() {

  const [categories, setCategories] = useState([]);
  const [selectedBrands, setSelectedBrands] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [activeComponent, setActiveComponent] = useState("cameraList");
  const [isComponentSidenavVisible, setIsComponentSidenavVisible] =
    useState(true);
  const [mainCartItems, setMainCartItems] = useState([]);
  const [cartItems, setCartItems] = useState([]);
  const [isCartModalOpen, setIsCartModalOpen] = useState(false);
  const [pickupDate, setPickupDate] = useState(null);
  const [returnDate, setReturnDate] = useState(null);
  const [actual_returnDate, setActual_ReturnDate] = useState(null);
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [quantities, setQuantities] = useState({});

  

  const getCSRFToken = () => {
    return window.csrf_token;
  };

  console.log('quantities', quantities)

  const findMatchingQuantity = (itemId, quantities) => {
    const matchingKey = Object.keys(quantities).find(
      (key) => key.toLowerCase() === itemId.toLowerCase()
    );
    return matchingKey ? quantities[matchingKey] : { quantity: 0, totalRate: 0 };
  };


  const createQuotationHandler = async (items) => {
    const bookingDetails = items.map((item) => {
      const cameraData = findMatchingQuantity(item.id, quantities);
      const { quantity, totalRate } = cameraData;
  
      return {
        rental_item_id: item.id,
        item_name: item.id,
        pricelist_name: item.price_list,
        price: item.price,
        quantity: quantity,
        amount: totalRate,
      };
    });

    const totalQuantity = items.reduce((acc, item) => {
      const cameraData = findMatchingQuantity(item.id, quantities);
      return acc + (cameraData.quantity || 0); // Add quantity for each item
    }, 0);

    try {
      const csrfToken = getCSRFToken();
      if (!csrfToken) {
        alert("CSRF token not found");
        return;
      }

      const quotationResponse = await createQuotation(
        selectedCustomer,
        bookingDetails,
        totalQuantity,
        csrfToken
      );

      console.log("API Response:", quotationResponse);
    } catch (error) {
      if (error.response) {
        console.error("Backend Response Error:", error.response);

        const backendError = error.response.data;
        alert(
          `Backend error: ${
            typeof backendError === "object"
              ? JSON.stringify(backendError, null, 2)
              : backendError
          }`
        );
      } else if (error.request) {
        console.error("Request Error:", error.request);
        alert(
          "No response received from the server. Please check your network connection."
        );
      }
    }
  };
  

  const toggleComponentSidenav = () => {
    setIsComponentSidenavVisible((prevState) => !prevState);
  };

  const handleTabChange = (tab) => {
    setActiveComponent(tab === "return" ? "cardList" : "cameraList");
  };


  const handleContinueToCheckout = () => {
    if (cartItems.length > 0) {
      createQuotationHandler(cartItems);
      setMainCartItems((prevItems) => [...prevItems, ...cartItems]);
      setCartItems([]);
      setIsCartModalOpen(false);
    } else {
      console.log("Cart Modal is empty. No items to transfer.");
    }
  };

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await getCategories();
        const formattedData = response.map((category_data) => ({
          id: category_data.category_id,
          name: category_data.category_name,
          item_count: category_data.item_count,
        }));
        setCategories(formattedData);
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    };
    fetchCategories();
  }, []);

  const handleDateChange = (type, date) => {
    if (type === "pickup") {
      setPickupDate(date);
    } else if (type === "return") {
      setReturnDate(date);
    }
    if (type === "actual_return") {
      setActual_ReturnDate(date);
    }
  };

  useEffect(() => {
    const fetchQuotations = async () => {
      try {
        const response = await getCustomerDraftQuotations(selectedCustomer);
        if (response.message && response.message.quotations) {
          const formattedData = response.message.quotations.flatMap(
            (quotation) =>
              quotation.custom_rental_items.map((item) => ({
                ...item,
                total: quotation.total,
                transaction_date: quotation.transaction_date,
              }))
          );
          setMainCartItems(formattedData);
        }
      } catch (error) {
        console.error("Error fetching quotations:", error);
      }
    };

    if (selectedCustomer) {
      fetchQuotations();
    }
  }, [selectedCustomer]);

  const handleClearFilter = () => {
    setSelectedCategory("");
    setSelectedBrands("");
    setPickupDate(null);
    setReturnDate(null);
    setActual_ReturnDate(null);
    setQuantities(0)
  };

  return (
    <div className="App">
      <FrappeProvider>
        <div className="App grid gap-2 grid-rows-[auto,1fr] min-h-screen">
          <div className="w-full mb-2">
            <Header onButtonClick={toggleComponentSidenav} />
          </div>

          <div className="grid w-full relative grid-cols-12 gap-2">
            <div className="col-span-12 sm:col-span-3">
              {isComponentSidenavVisible && (
                <SideNav
                  onFiltersChange={(category, brand) => {
                    setSelectedCategory(category);
                    setSelectedBrands(brand);
                  }}
                  onTabChange={handleTabChange}
                  selectedCategory={selectedCategory}
                  setSelectedCategory={setSelectedCategory}
                  selectedBrands={selectedBrands}
                  setSelectedBrands={setSelectedBrands}
                  categories={categories}
                  onDateChange={handleDateChange}
                  selectedCustomer={selectedCustomer}
                  setSelectedCustomer={setSelectedCustomer}
                  pickupDate={pickupDate}
                  returnDate={returnDate}
                  actualReturnDate={actual_returnDate}
                  onClearFilter={handleClearFilter}
                />
              )}
            </div>

            <div
              className={`${
                activeComponent === "cameraList"
                  ? "col-span-12 sm:col-span-6"
                  : "col-span-12 sm:col-span-9"
              }`}
            >
              {activeComponent === "cameraList" ? (
                <CameraList
                  selectedCategory={selectedCategory}
                  selectedBrands={selectedBrands}
                  setMainCartItems={setMainCartItems}
                  mainCartItems={mainCartItems}
                  onContinueToCheckout={handleContinueToCheckout}
                  cartItems={cartItems}
                  setCartItems={setCartItems}
                  setIsCartModalOpen={setIsCartModalOpen}
                  pickupDate={pickupDate}
                  returnDate={returnDate}
                  actual_returnDate={actual_returnDate}
                  selectedCustomer={selectedCustomer}
                  quantities={quantities}
                  setQuantities={setQuantities}
                  createQuotationHandler={createQuotationHandler}
                />
              ) : (
                <CardList />
              )}
            </div>

            {/* Rental Cart */}
            {activeComponent === "cameraList" && (
              <div className="col-span-12 sm:col-span-3">
                <RentalCart
                  mainCartItems={mainCartItems}
                  setMainCartItems={setMainCartItems}
                  selectedCustomer={selectedCustomer}
                />
              </div>
            )}
          </div>
        </div>
      </FrappeProvider>
    </div>
  );
}

export default App;
