// src/components/CardList.js
import React, { useEffect, useState } from "react";
import Card from "./Card";
import { getBeWithFinancialDetails } from "../services/api";

const CardList = () => {

  const [financialData, setFinancialData] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBookingData = async () => {
      try {
        const BookingData = await getBeWithFinancialDetails()
        const formattedBookingData = (BookingData || []).map((booking_detail) => ({
          id: booking_detail.booking_entry,
          status: booking_detail.payment_status,
          customer_data: booking_detail.customer,
          date: booking_detail.actual_to_date,
          totalPrice: booking_detail.total_agreement_amount,
          advanceAmount: booking_detail.amount_received,
          balanceAmount: booking_detail.pending_amount,
          itemNames: booking_detail.rental_items.map(item => item.item_name).join(', '),
          itemName: booking_detail.rental_items[0]?.item_name,
      }));
  
  
        setFinancialData(formattedBookingData);
      } catch (error) {
        setError(error.message || "Failed to fetch data");
      }
    }
    fetchBookingData();
  })

  console.log(financialData);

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
            itemNames={data.itemNames}
          />
        </div>
      ))}
    </div>
  );
};
export default CardList;
