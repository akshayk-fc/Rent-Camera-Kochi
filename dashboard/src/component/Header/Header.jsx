import { useState, useEffect, useRef } from "react";
import { FaSearch, FaBars } from "react-icons/fa";
import { CiSearch } from "react-icons/ci";
import { PiCaretDownBold } from "react-icons/pi";
import cameralogo from "../../assets/images/header/camera_logo.png";
import {
  VITE_PUBLIC_DESK_LINK,
  VITE_PUBLIC_DASHBOARD,
  VITE_AUTHENTICATION,
} from "../../../../constants";

function Header({
  onButtonClick,
  searchQuery,
  setSearchQuery,
  handleKeyDown,
  handleSearchClick,
  handleSearchChange,
  userImage,
  user,
}) {
  const [isNavbarVisible, setIsNavbarVisible] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const toggleDropdown = () => {
    setDropdownOpen(!dropdownOpen);
  };

  const handleLogout = async () => {
    try {
      await fetch(`${VITE_AUTHENTICATION}/api/method/logout`, {
        credentials: "include",
      });
      window.location.href = `${VITE_AUTHENTICATION}/login`; 
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };
  

  const toggleNavbar = () => setIsNavbarVisible(!isNavbarVisible);

  function getUserInitials(fullName) {
    if (!fullName) return "";

    const names = fullName.trim().split(" ");
    if (names.length === 1) {
      return names[0][0];
    }
    return names[0][0] + names[names.length - 1][0];
  }

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="w-full">
      <div className="bg-[#F5C725] p-2 flex items-center justify-between w-full">
        <div className="flex items-center">
          <a href={VITE_PUBLIC_DASHBOARD}>
            <img src={cameralogo} alt="Logo" className="h-12 w-auto" />
          </a>
        </div>

        <div className="hidden md:flex items-center bg-transparent rounded-lg w-1/2">
          <input
            type="text"
            placeholder="Search..."
            className="w-full p-2 border rounded-l-lg text-gray-700"
            value={searchQuery}
            onChange={handleSearchChange}
            onKeyDown={handleKeyDown}
          />
          <div
            className="flex items-center justify-center bg-[#262E2C] text-white p-2 w-[60px] h-full"
            onClick={handleSearchClick}
          >
            <CiSearch className="text-[#F5C725] h-[25px] w-[auto]" />
          </div>
        </div>

        <a
          href={VITE_PUBLIC_DESK_LINK}
          className="hidden md:inline text-black font-semibold text-lg"
        >
          DESK
        </a>
        <div className="relative" ref={dropdownRef}>
          <div onClick={toggleDropdown} className="cursor-pointer">
            {userImage ? (
              <div className="h-10 w-10 rounded-full overflow-hidden bg-white">
                <img
                  src={userImage}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="h-9 w-9 rounded-full bg-[#ffe7a6] text-yellow-700 flex items-center justify-center font-bold text-md uppercase">
                {getUserInitials(user?.full_name || user?.name)}
              </div>
            )}
          </div>
          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border z-50">
              <div className="px-4 py-3 border-b font-medium text-gray-900">
                {user?.full_name || user?.name}
              </div>
              <button
                onClick={handleLogout}
                className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Search Bar */}
      <div className="flex md:hidden p-2 items-center bg-yellow-400">
        <div className="flex items-center bg-transparent rounded-lg w-full">
          <input
            type="text"
            placeholder="Search..."
            className="w-full p-2 border rounded-l-lg text-gray-700"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleKeyDown}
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
