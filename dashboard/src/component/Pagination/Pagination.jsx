import React from "react";

const Pagination = () => {
  return (
    <div>
      {/* {totalPages > 1 && ( */}
      <div className="flex items-center justify-center space-x-2 mt-4">
        <button
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className={`px-4 py-2 text-sm font-medium border rounded-lg transition-all 
        ${
          currentPage === 1
            ? "bg-gray-200 text-gray-500 cursor-not-allowed"
            : "bg-[#F5C725] text-gray-800 hover:bg-yellow-500 focus:ring focus:ring-yellow-300"
        }
      `}
        >
          Previous
        </button>
        <span className="text-sm text-gray-700">
          Page <span className="font-semibold">{currentPage}</span> of{" "}
          <span className="font-semibold">{totalPages}</span>
        </span>
        <button
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className={`px-4 py-2 text-sm font-medium border rounded-lg transition-all 
        ${
          currentPage === totalPages
            ? "bg-gray-200 text-gray-500 cursor-not-allowed"
            : "bg-[#F5C725] text-gray-800 hover:bg-yellow-500 focus:ring focus:ring-yellow-300"
        }
      `}
        >
          Next
        </button>
      </div>
      {/* )} */}
    </div>
  );
};

export default Pagination;
