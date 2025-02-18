import React, { useEffect, useState } from "react";
import { format } from "date-fns";
import Card from "./Card";
import { getBeWithFinancialDetails } from "../services/api";
import ReturnOrderPopup from "./ReturnOrderPopup/ReturnOrderPopup.jsx";

const CardList = ({
  addToast,
  onRedirectToCameraList,
  financialData,
  setFinancialData,
  setAllBookingData,
  getCSRFToken,
  allBookingData,
  setIsDropdownOpen,
  setFilterCustomer,
}) => {
  const [toDate, setToDate] = useState(null);

  useEffect(() => {
    const fetchBookingData = async () => {
      try {
        const BookingData = await getBeWithFinancialDetails();
        const formattedBookingData = (BookingData || []).map(
          (booking_detail) => ({
            id: booking_detail.booking_entry,
            status: booking_detail.date_status,
            customer_data: booking_detail.customer,
            date: booking_detail.actual_to_date,
            totalPrice: booking_detail.total_agreement_amount,
            advanceAmount: booking_detail.amount_received,
            balanceAmount: booking_detail.pending_amount,
            itemName: booking_detail.rental_items[0]?.item_name,
            rentalItems: booking_detail.rental_items,
          })
        );

        setFinancialData(formattedBookingData);
        setAllBookingData(formattedBookingData);
      } catch (error) {
        console.log(error.message);
      }
    };
    fetchBookingData();
  }, []);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 p-4 scroll-smooth">
      {financialData.filter((data) => data.status !== "Upcoming").length > 0 ? (
        financialData
          // .filter((data) => data.status !== "Upcoming")
          .map((data, index) => (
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
    <ReturnOrderPopup 
      financialData={financialData}
    />
    </div>
  );
};
export default CardList;
