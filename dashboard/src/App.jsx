import React, { useState, useEffect } from "react";
// import './App.css'
import { FrappeProvider } from "frappe-react-sdk";
import SideNav from "./component/Sidenav/SideNav";
import CameraList from "./component/CameraList/CameraList";
import CardList from "./component/CardList";
import Header from "./component/Header/Header";
import RentalCart from "./component/RentalCart/RentalCart";
import { getCategories } from "./services/api.jsx";

function App() {
  const [activeComponent, setActiveComponent] = useState("cameraList");
  const [isComponentSidenavVisible, setIsComponentSidenavVisible] =
    useState(true);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedBrands, setSelectedBrands] = useState("");
  const [categories, setCategories] = useState([]);

  const toggleComponentSidenav = () => {
    setIsComponentSidenavVisible((prevState) => !prevState); // Toggle the current visibility state
  };

  const handleTabChange = (tab) => {
    setActiveComponent(tab === "return" ? "cardList" : "cameraList");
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
                />
              ) : (
                <CardList />
              )}
            </div>

            {/* Rental Cart */}
            {activeComponent === "cameraList" && (
              <div className="col-span-12 sm:col-span-3">
                <RentalCart />
              </div>
            )}
          </div>
        </div>
      </FrappeProvider>
    </div>
  );
}

export default App;
