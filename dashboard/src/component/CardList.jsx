import React, { useEffect, useState } from "react";
import Card from "./Card";
import {
  getBeWithFinancialDetails,
  getBookingEntryStatus,
  getRetunedItemStatus,
} from "../services/api";
import Pagination from "./Pagination/Pagination.jsx";
import dayjs from "dayjs";

const CardList = ({
  addToast,
  onRedirectToCameraList,
  financialData,
  setFinancialData,
  setAllBookingData,
  currentPage,
  setCurrentPage,
  isLoading,
  setIsLoading,
  allBookingData,
  formatDate,
  fetchData,
}) => {
  const [toDate, setToDate] = useState(null);
  const itemsPerPage = 12;

  useEffect(() => {
    const fetchBookingData = async () => {
      try {
        setIsLoading(true);
        const BookingData = await getBeWithFinancialDetails(); // fetches the booking entry data
        const bookingStatusData = await getBookingEntryStatus(); // fetch the status (Rented, reserved or cancelled) of each booking entry

        const bookingStatusMap = new Map(
          bookingStatusData.booking_entries.map((entry) => [
            entry.name,
            entry.status,
          ])
        );

        const returnedItemsStatusPromises = BookingData.map(
          async (booking_detail) => {
            const returnedStatus = await getRetunedItemStatus(
              booking_detail.booking_entry
            );
            return { bookingId: booking_detail.booking_entry, returnedStatus };
          }
        ); // to check the status of items if it's returned or not

        const returnedItemsStatusArray = await Promise.all(
          returnedItemsStatusPromises
        );
        const returnedItemsMap = new Map(
          returnedItemsStatusArray.map(({ bookingId, returnedStatus }) => [
            bookingId,
            returnedStatus?.rental_items || [],
          ])
        );

        const formattedBookingData = (BookingData || [])
          .map((booking_detail) => {
            const rentalItems = booking_detail.rental_items.map((item) => {
              const isReturned = returnedItemsMap
                .get(booking_detail.booking_entry)
                ?.some(
                  (retItem) =>
                    retItem.rental_item_id === item.item_name &&
                    retItem.returned_item === 1
                );
              return { ...item, isReturned };
            });

            return {
              id: booking_detail.booking_entry,
              status: ["Returned", "Partially Returned"].includes(
                booking_detail.booking_status
              )
                ? booking_detail.booking_status
                : booking_detail.date_status,
              customer_data: booking_detail.customer,
              date: new Date(booking_detail.actual_to_date),
              totalPrice: booking_detail.total_agreement_amount,
              advanceAmount: booking_detail.amount_received,
              balanceAmount: booking_detail.pending_amount,
              itemName: booking_detail.rental_items[0]?.item_name,
              rentalItems,
              bookingEntryStatus:
                bookingStatusMap.get(booking_detail.booking_entry) || "Unknown",
            };
          })
          .filter(
            (booking) =>
              booking.bookingEntryStatus !== "Reserved" &&
              booking.bookingEntryStatus != "Cancelled"
          );

        setFinancialData(formattedBookingData);
        setAllBookingData(formattedBookingData);
      } catch (error) {
        addToast(
          error.message || "Failed to fetch data from the server",
          "error"
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchBookingData();
  }, []);

  // useEffect(() => {
  //   if (!extendpickupDate || !extendreturnDate) return;

  //   const filteredData = allBookingData.filter((booking) => {
  //     const bookingDate = new Date(booking.date);
  //     return (
  //       bookingDate >= new Date(extendpickupDate) &&
  //       bookingDate <= new Date(extendreturnDate)
  //     );
  //   });

  //   setCurrentPage(1);
  //   setFinancialData(filteredData);
  // }, [extendpickupDate, extendreturnDate, allBookingData]);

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
            <div className="w-12 h-12 border-4 border-gray-300 border-t-[#F5C725] rounded-full animate-spin"></div>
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
                date={dayjs(data.date).format("DD/MM/YYYY hh:mm A")}
                totalPrice={data.totalPrice}
                advanceAmount={data.advanceAmount}
                balanceAmount={data.balanceAmount}
                itemName={data.itemName}
                rentalItems={data.rentalItems}
                bookingEntryStatus={data.bookingEntryStatus}
                addToast={addToast}
                toDate={toDate}
                formatDate={formatDate}
                fetchData={fetchData}
                setToDate={setToDate}
                onRedirectToCameraList={() =>
                  onRedirectToCameraList(
                    data.id,
                    data.rentalItems,
                    data.customer_data,
                    dayjs(data.date).format("DD/MM/YYYY hh:mm A"),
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
      {!isLoading && totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
          selectedPriceList={null}
        />
      )}
    </div>
  );
};
export default CardList;
