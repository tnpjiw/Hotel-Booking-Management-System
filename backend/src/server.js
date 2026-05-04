import app from "./app.js";
import { ensureBookingAuditColumns } from "./config/ensure-schema.js";

const PORT = process.env.PORT;

const startServer = async () => {
  try {
    await ensureBookingAuditColumns();
    app.listen(PORT, () => {
      console.log(`Server running on PORT ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server", error);
    process.exit(1);
  }
};

startServer();
