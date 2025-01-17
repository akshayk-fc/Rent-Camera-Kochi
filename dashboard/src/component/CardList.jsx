// src/components/CardList.js
import React from "react";
import Card from "./Card";

const cardData = [
  {
    id: 1234567,
    status: "Due Today",
    customer: "Joe Joseph",
    date: "12-12-2012",
    price: 100,
    advanceAmount: 30,
    brand: "Canon",
    model: "5D MarkIII Body",
  },
  {
    id: 1234567,
    status: "Overdue",
    customer: "Jane Smith",
    date: "12-12-2012",
    price: 150,
    advanceAmount: 50,
    brand: "Nikon",
    model: "Z6 Mirrorless Body",
  },
  {
    id: 1234567,
    status: "Due Tomorrow",
    customer: "Deric Johnson",
    date: "12-12-2012",
    price: 150,
    advanceAmount: 50,
    brand: "Nikon",
    model: "Z6 Mirrorless Body",
  },
  {
    id: 1234567,
    status: "Active",
    customer: "Alice Brown",
    date: "12-12-2012",
    price: 150,
    advanceAmount: 50,
    brand: "Nikon",
    model: "Z6 Mirrorless Body",
  },
  {
    id: 1234567,
    status: "Partially Returned",
    customer: "Joe Joseph",
    date: "12-12-2012",
    price: 100,
    advanceAmount: 30,
    brand: "Canon",
    model: "5D MarkIII Body",
  },
  {
    id: 1234567,
    status: "Partially Returned",
    customer: "Jane Smith",
    date: "12-12-2012",
    price: 150,
    advanceAmount: 50,
    brand: "Nikon",
    model: "Z6 Mirrorless Body",
  },
  {
    id: 1234567,
    status: "Due Today",
    customer: "Alice Brown",
    date: "12-12-2012",
    price: 150,
    advanceAmount: 50,
    brand: "Nikon",
    model: "Z6 Mirrorless Body",
  },
  {
    id: 1234567,
    status: "Overdue",
    customer: "Alice Brown",
    date: "12-12-2012",
    price: 150,
    advanceAmount: 50,
    brand: "Nikon",
    model: "Z6 Mirrorless Body",
  },
  {
    id: 1234567,
    status: "Due Today",
    customer: "Joe Joseph",
    date: "12-12-2012",
    price: 100,
    advanceAmount: 30,
    brand: "Canon",
    model: "5D MarkIII Body",
  },
  {
    id: 1234567,
    status: "Overdue",
    customer: "Jane Smith",
    date: "12-12-2012",
    price: 150,
    advanceAmount: 50,
    brand: "Nikon",
    model: "Z6 Mirrorless Body",
  },
];

const CardList = () => {
  return (
    <div className="grid  grid-cols-1 md:grid-cols-3 lg:grid-cols-4  gap-4 p-4">
      {cardData.map((data, index) => (
        <div key={index} className="flex-none">
          <Card
            id={data.id}
            status={data.status}
            customer={data.customer}
            date={data.date}
            price={data.price}
            advanceAmount={data.advanceAmount}
            brand={data.brand}
            model={data.model}
          />
        </div>
      ))}
    </div>
  );
};
export default CardList;
