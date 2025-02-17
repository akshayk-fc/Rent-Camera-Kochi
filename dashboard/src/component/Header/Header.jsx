import React, { useState } from "react";
import { FaSearch, FaBars } from "react-icons/fa";
import { CiSearch } from "react-icons/ci";
import { PiCaretDownBold } from "react-icons/pi";
import headerprofile from "../../assets/images/header/header-profile-pic.png";
import cameralogo from "../../assets/images/header/camera_logo.png";
import {
  VITE_PUBLIC_DESK_LINK,
  VITE_PUBLIC_DASHBOARD,
} from "../../../../constants";
// import { HiViewList } from "react-icons/hi";

function Header({
  onButtonClick,
  searchQuery,
  setSearchQuery,
  handleKeyDown,
  handleSearchClick,
}) {
  const navItems = {
    // HOME:[],
    SHOP: ["Category 1", "Category 2", "Category 3"],
    RENT: ["Rental 1", "Rental 2", "Rental 3"],
    CUSTOMISE: ["Option 1", "Option 2", "Option 3"],
    BRANDS: ["Brand 1", "Brand 2", "Brand 3"],
  };

  const [isNavbarVisible, setIsNavbarVisible] = useState(false);

  const toggleNavbar = () => setIsNavbarVisible(!isNavbarVisible);

  // Non-Dropdown Nav Items
  const additionalNavItems = [
    "OUR COLLECTIONS",
    "SALE",
    "OUR SERVICES",
    "CONTACT US",
  ];

  return (
    <header className="w-full">
      {/* Top Navbar */}
      <div className="bg-yellow-400 p-2 flex items-center justify-between w-full">
        {/* Logo */}
        <div className="flex items-center">
          <a href={VITE_PUBLIC_DASHBOARD}>
            <img src={cameralogo} alt="Logo" className="h-12 w-auto" />
          </a>
        </div>

        {/* Search Bar (Visible on medium and larger screens) */}
        <div className="hidden md:flex items-center bg-transparent rounded-lg w-1/2">
          <input
            type="text"
            placeholder="Search..."
            className="w-full p-2 border rounded-l-lg text-gray-700"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <div
            className="flex items-center justify-center bg-[#262E2C] text-white p-2 w-[60px] h-full"
            onClick={handleSearchClick}
          >
            <CiSearch className="text-[#F5C725] h-[25px] w-[auto]" />
          </div>
        </div>

        {/* FAQ and Profile (For larger screens) */}
        <a
          href={VITE_PUBLIC_DESK_LINK}
          className="hidden md:inline text-black font-semibold text-lg"
        >
          DESK
        </a>
        <img
          src={headerprofile}
          alt="Profile"
          className="h-10 w-10 rounded-full"
        />
      </div>

      {/* Mobile Search Bar */}
      <div className="flex md:hidden p-2 items-center bg-yellow-400">
        <div className="flex items-center bg-transparent rounded-lg w-full">
          <input
            type="text"
            placeholder="Search..."
            className="w-full p-2 border rounded-l-lg text-gray-700"
          />
          <div className="flex items-center justify-center bg-[#262E2C] text-white p-2 w-[60px] h-full">
            <CiSearch className="text-[#F5C725] h-[25px] w-[auto]" />
          </div> 
        </div>
      </div>

      {/* Bottom Navbar */}
      {/* <div className="bg-black text-white p-3 flex justify-between md:justify-center items-center">
        <a
              href="#home"
              className="block py-1 px-2 hover:bg-gray-200 hover:text-black"
              onClick={onButtonClick}>
              HOME
            </a>
        <FaBars
          className="md:hidden cursor-pointer text-lg"
          onClick={toggleNavbar}
        />

        <ul className="hidden md:flex space-x-4">
          <li className="px-4 py-2 hover:bg-gray-200 hover:text-black"></li>
           
        <a
              href="#home"
              >
              HOME
            </a>
          {Object.keys(navItems).map((item, index) => (
            <li key={index} className="group relative list-none">
              <a href="#" className="flex items-center space-x-3 text-white">
                <span>{item}</span>
                <PiCaretDownBold className="group-hover:rotate-180 transition-transform" />
              </a>
              <ul className="absolute hidden group-hover:block bg-black text-white mt-2 w-40 shadow-lg rounded z-50">
                {navItems[item].map((dropdownItem, idx) => (
                  <li
                    key={idx}
                    className="px-4 py-2 hover:bg-gray-200 hover:text-black"
                  >
                    <a href="#">{dropdownItem}</a>
                  </li>
                ))}
              </ul>
            </li>
          ))}

          {additionalNavItems.map((item, index) => (
            <li key={index} className="list-none">
              <a
                href={`#${item.replace(/\s+/g, "").toLowerCase()}`}
                className="text-white hover:text-yellow-500 no-underline"
              >
                {item}
              </a>
            </li>
          ))}
        </ul>
      </div> */}

      {/* {isNavbarVisible && (
        <div className="md:hidden bg-black text-white p-3">
          {Object.keys(navItems).map((item, index) => (
            <details key={index} className="w-full">
              <summary className="flex justify-between cursor-pointer px-2 py-1">
                {item}
                <PiCaretDownBold />
              </summary>
              <ul className="pl-4 mt-1">
                {navItems[item].map((dropdownItem, idx) => (
                  <li
                    key={idx}
                    className="py-1 hover:bg-gray-200 hover:text-black"
                  >
                    <a href="#" className="block">
                      {dropdownItem}
                    </a>
                  </li>
                ))}
              </ul>
            </details>
          ))}

          
          <div className="mt-3">
            {additionalNavItems.map((item, index) => (
              <a
                key={index}
                href={`#${item.replace(/\s+/g, "").toLowerCase()}`}
                className="block py-1 px-2 hover:bg-gray-200 hover:text-black"
              >
                {item}
              </a>
            ))}
          </div>
        </div>
      )} */}
    </header>
  );
}

export default Header;
