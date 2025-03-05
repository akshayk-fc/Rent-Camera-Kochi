import React, { useEffect, useState } from "react";
import { format } from "date-fns";
import Card from "./Card";
import {
  getBeWithFinancialDetails,
  getBookingEntryStatus,
} from "../services/api";
import Pagination from "./Pagination/Pagination.jsx";

const CardList = ({
  addToast,
  onRedirectToCameraList,
  financialData,
  setFinancialData,
  setAllBookingData,
  currentPage,
  setCurrentPage,
  getCSRFToken,
  allBookingData,
  setIsDropdownOpen,
  setFilterCustomer,
}) => {
  const [toDate, setToDate] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const itemsPerPage = 12;

  useEffect(() => {
    const fetchBookingData = async () => {
      try {
        setIsLoading(true);
        const BookingData = await getBeWithFinancialDetails();
        const bookingStatusData = await getBookingEntryStatus();

        const bookingStatusMap = new Map(
          bookingStatusData.booking_entries.map((entry) => [
            entry.name,
            entry.status,
          ])
        );

        const formattedBookingData = (BookingData || [])
          .map((booking_detail) => ({
            id: booking_detail.booking_entry,
            status: booking_detail.date_status,
            customer_data: booking_detail.customer,
            date: booking_detail.actual_to_date,
            totalPrice: booking_detail.total_agreement_amount,
            advanceAmount: booking_detail.amount_received,
            balanceAmount: booking_detail.pending_amount,
            itemName: booking_detail.rental_items[0]?.item_name,
            rentalItems: booking_detail.rental_items,
            bookingEntryStatus:
              bookingStatusMap.get(booking_detail.booking_entry) || "Unknown",
          }))
          .filter((booking) => booking.bookingEntryStatus !== "Reserved");

        setFinancialData(formattedBookingData);
        setAllBookingData(formattedBookingData);
      } catch (error) {
        console.log(error.message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchBookingData();
  }, []);

  const filteredData = financialData.filter(
    (data) =>
      data.status !== "Upcoming" &&
      data.status !== "No Rental From Date" &&
      data.status !== "No Actual To Date"
  );
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const paginatedData = filteredData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 p-4 scroll-smooth">
        {isLoading ? (
          <div className="col-span-full flex flex-col justify-center items-center py-10">
            <div className="w-12 h-12 border-4 border-gray-300 border-t-yellow-400 rounded-full animate-spin"></div>
            <p className="mt-4 text-gray-600 text-sm font-medium">
              Loading Booking Entries...
            </p>
          </div>
        ) : paginatedData.length > 0 ? (
          paginatedData.map((data, index) => (
            <div key={index} className="flex-none">
              <Card
                id={data.id}
                status={data.status}
                customer={data.customer_data}
                date={data.date}
                totalPrice={data.totalPrice}
                advanceAmount={data.advanceAmount}
                balanceAmount={data.balanceAmount}
                itemName={data.itemName}
                rentalItems={data.rentalItems}
                bookingEntryStatus={data.bookingEntryStatus}
                addToast={addToast}
                toDate={toDate}
                setToDate={setToDate}
                onRedirectToCameraList={() =>
                  onRedirectToCameraList(
                    data.id,
                    data.rentalItems,
                    data.customer_data,
                    data.date,
                    toDate
                  )
                }
              />
            </div>
          ))
        ) : (
          <div className="col-span-full text-center text-gray-500">
            No booking entry found.
          </div>
        )}
      </div>
      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
          selectedPriceList={null} // Assuming this isn't needed here
        />
      )}
    </div>
  );
};
export default CardList;
