import React, { useState } from "react";
// import './App.css'
import { FrappeProvider } from 'frappe-react-sdk'
import SideNav from "./component/Sidenav/SideNav";
import CameraList from "./component/CameraList/CameraList";
import CardList from "./component/CardList";
import Header from "./component/Header/Header";
import RentalCart from "./component/RentalCart/RentalCart";
function App() {
	const [activeComponent, setActiveComponent] = useState("cameraList");
	const [isComponentSidenavVisible, setIsComponentSidenavVisible] = useState(true);
	const [selectedCategory, setSelectedCategory] = useState(""); 
  	const [selectedBrands, setSelectedBrands] = useState("");

	const toggleComponentSidenav = () => {
	  setIsComponentSidenavVisible(prevState => !prevState); // Toggle the current visibility state
	};
	const [pickupDate, setPickupDate] = useState(null);
  const [returnDate, setReturnDate] = useState(null);
  const [actual_returnDate, setActual_ReturnDate] = useState(null);

  
	const handleTabChange = (tab) => {
	  setActiveComponent(tab === "return" ? "cardList" : "cameraList");
	};
	const handleDateChange = (type, date) => {
		if (type === "pickup") {
		  setPickupDate(date);
		} else if (type === "return") {
		  setReturnDate(date);
		}if(type === "actual_return"){
			setActual_ReturnDate(date)
		}
		
	  };
	
  return (
	<div className="App">
		
	  <FrappeProvider>
	  <div className="App grid gap-2 grid-rows-[auto,1fr] min-h-screen">
      <div className="w-full mb-2">
	 <Header onButtonClick={toggleComponentSidenav}/>
	 </div>

	
	 <div className="grid w-full relative grid-cols-12 gap-2">
	   <div className="col-span-12 sm:col-span-3">
	   {isComponentSidenavVisible &&  
	   		<SideNav
			   onDateChange={handleDateChange}
			 
				onFiltersChange={(category, brand) => {
					setSelectedCategory(category);
					setSelectedBrands(brand);
				}}
				onTabChange={handleTabChange}
				selectedCategory={selectedCategory} 
				setSelectedCategory={setSelectedCategory}
				selectedBrands={selectedBrands}
				setSelectedBrands={setSelectedBrands}
			/>}
	   </div>

	   <div
		 className={`${
		   activeComponent === "cameraList"
			 ? "col-span-12 sm:col-span-6"
			 : "col-span-12 sm:col-span-9"
		 }`}
	   >
		 {activeComponent === "cameraList" ? 
		 	<CameraList 
		 		selectedCategory={selectedCategory} 
				selectedBrands={selectedBrands} 
				pickupDate={pickupDate} returnDate={returnDate} actual_returnDate={actual_returnDate}
			/> : <CardList />}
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
  )
}

export default App
