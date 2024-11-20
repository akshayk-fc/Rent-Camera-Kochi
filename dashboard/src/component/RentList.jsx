import React from 'react';
import Rentlistview from './Rentlistview';

const Rentlistdata = [
  { 
    id:1234567,
    status:'Available',
    price: 100, 
    brand: 'Canon', 
    model:'5D MarkIII Body'
  },
  { 
    id:1234567,
    status:'Reserved',
    price: 100, 
    brand: 'Canon', 
    model:'5D MarkIII Body'
  },
  { 
    id:1234567,
    status:'Rented',
    price: 100, 
    brand: 'Canon', 
    model:'5D MarkIII Body'
  },
  { 
    id:1234567,
    status:'Rented',
    price: 100, 
    brand: 'Canon', 
    model:'5D MarkIII Body'
  },
  { 
    id:1234567,
    status:'Available',
    price: 100, 
    brand: 'Canon', 
    model:'5D MarkIII Body'
  },
  { 
    id:1234567,
    status:'Reserved',
    price: 100, 
    brand: 'Canon', 
    model:'5D MarkIII Body'
  },
  { 
    id:1234567,
    status:'Available',
    price: 100, 
    brand: 'Canon', 
    model:'5D MarkIII Body'
  },
  { 
    id:1234567,
    status:'Rented',
    price: 100, 
    brand: 'Canon', 
    model:'5D MarkIII Body'
  },
  { 
    id:1234567,
    status:'Reserved',
    price: 100, 
    brand: 'Canon', 
    model:'5D MarkIII Body'
  },
  { 
    id:1234567,
    status:'Available',
    price: 100, 
    brand: 'Canon', 
    model:'5D MarkIII Body'
  },
  { 
    id:1234567,
    status:'Available',
    price: 100, 
    brand: 'Canon', 
    model:'5D MarkIII Body'
  },
  { 
    id:1234567,
    status:'Rented',
    price: 100, 
    brand: 'Canon', 
    model:'5D MarkIII Body'
  },
];

const Rentlist = () => {
    return (
      <div className="flex flex-wrap justify-center gap-2">
        {Rentlistdata.map((data, index) => (
          <div key={index} className="flex-none">
            <Rentlistview 
              id={data.id}
              status={data.status}
              price={data.price}  
              brand={data.brand} 
              model={data.model} 
              data={"data"}
            />
          </div>
        ))}
      </div>
    );
  };
export default Rentlist;
