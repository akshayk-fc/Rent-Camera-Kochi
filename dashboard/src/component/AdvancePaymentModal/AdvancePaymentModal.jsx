import React, { useState } from "react";
import { createAdvancePayment } from "../../services/api.jsx";

const AdvancePaymentModal = ({
  isOpen,
  onClose,
  onSuccess,
  customer,
  defaultAmount,
  csrfToken,
  addToast,
}) => {
  const [amount, setAmount] = useState(defaultAmount || "");
  const [modeOfPayment, setModeOfPayment] = useState("Cash");
  const [referenceNo, setReferenceNo] = useState("");
  const [remarks, setRemarks] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) {
      addToast("Please enter a valid amount.", "error");
      return;
    }
    if (!modeOfPayment) {
      addToast("Please select a mode of payment.", "error");
      return;
    }

    setIsProcessing(true);
    try {
      const response = await createAdvancePayment(
        customer,
        amount,
        modeOfPayment,
        // referenceNo,
        remarks,
        csrfToken
      );
      
      const responseData = response?.message || response;

      if (responseData && responseData.status === "success") {
        addToast("Advance payment created successfully.", "success");
        onSuccess(responseData);
      } else {
        addToast(responseData?.error || "Failed to create payment.", "error");
      }
    } catch (error) {
      addToast(error.message || "An error occurred.", "error");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg shadow-xl p-6 w-11/12 max-w-md">
        <h2 className="text-lg font-semibold mb-4 text-black">Collect Advance Payment</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Amount *
            </label>
            <input
              type="number"
              min="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full border border-gray-300 rounded-md p-2 text-black"
              required
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Mode of Payment *
            </label>
            <select
              value={modeOfPayment}
              onChange={(e) => setModeOfPayment(e.target.value)}
              className="w-full border border-gray-300 rounded-md p-2 text-black"
              required
            >
              <option value="Cash">Cash</option>
              <option value="UPI">UPI</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Card">Card</option>
              <option value="Cheque">Cheque</option>
            </select>
          </div>
          {/* <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Reference Number
            </label>
            <input
              type="text"
              value={referenceNo}
              onChange={(e) => setReferenceNo(e.target.value)}
              className="w-full border border-gray-300 rounded-md p-2 text-black"
              placeholder="e.g. Transaction ID"
            />
          </div> */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Remarks
            </label>
            <textarea
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              className="w-full border border-gray-300 rounded-md p-2 text-black"
              rows="2"
            />
          </div>
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isProcessing}
              className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isProcessing}
              className="bg-yellow-500 text-white px-4 py-2 rounded-md hover:bg-yellow-600 disabled:opacity-50"
            >
              {isProcessing ? "Processing..." : "Create Payment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdvancePaymentModal;
