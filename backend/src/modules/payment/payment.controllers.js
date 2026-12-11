import { getPaginationParams } from "../../utils/pagination.js";
import { getPaymentHistorySvc, PAYMENT_STATES } from "./payment.service.js";

export const handleGetPaymentHistory = async (req, res) => {
  try {
    const { userId } = req.params;
    const { status } = req.query;
    const { page, limit } = getPaginationParams(req);

    if (status && !PAYMENT_STATES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment status",
      });
    }

    const result = await getPaymentHistorySvc(userId, req.user.role, {
      status,
      page,
      limit,
    });

    return res.status(200).json({
      success: true,
      message: "Payments fetched successfully",
      ...result,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
