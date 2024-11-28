import React from 'react';
import Rentlistview from './Rentlistview';


const Rentlist = ({ cameras }) => {
    return (
      <div className="flex flex-wrap w-full justify-center gap-2">
        {cameras.map((data, index) => (
          <div key={index} className="flex-none">
            <Rentlistview 
              id={data.id}
              status={data.status || "Available"}
              price={data.price}  
              brand={data.brand || "N/A"}  
              model={data.name || "N/A"} 
              price_list={data.price_list}
            />
          </div>
        ))}
      </div>
    );
  };
export default Rentlist;
