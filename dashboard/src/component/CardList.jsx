import React, { useEffect, useState } from "react";
import Card from "./Card";
import { getBeWithFinancialDetails } from "../services/api";

const CardList = ({ addToast, onRedirectToCameraList}) => {

  const [financialData, setFinancialData] = useState([]);
  const [setError] = useState(null);
  const [toDate, setToDate] = useState(null);

  useEffect(() => {
    const fetchBookingData = async () => {
      try {
        const BookingData = await getBeWithFinancialDetails()
        const formattedBookingData = (BookingData || []).map((booking_detail) => ({
          id: booking_detail.booking_entry,
          status: booking_detail.date_status,
          customer_data: booking_detail.customer,
          date: booking_detail.actual_to_date,
          totalPrice: booking_detail.total_agreement_amount,
          advanceAmount: booking_detail.amount_received,
          balanceAmount: booking_detail.pending_amount,
          itemName: booking_detail.rental_items[0]?.item_name,
          rentalItems: booking_detail.rental_items,
      }));
  
  
        setFinancialData(formattedBookingData);
      } catch (error) {
        setError(error.message || "Failed to fetch data");
      }
    }
    fetchBookingData();
  })
  
  

  return (
    <div className="grid  grid-cols-1 md:grid-cols-3 lg:grid-cols-4  gap-4 p-4">
      {financialData.map((data, index) => (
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
                data.rentalItems,
                data.customer_data,
                data.date,
                toDate // Replace with `toDate` if it's a separate field
              )
            }
          />
        </div>
      ))}
    </div>
  );
};
export default CardList;
