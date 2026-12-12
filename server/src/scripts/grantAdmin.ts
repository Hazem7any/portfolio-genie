
import { connectDB } from "../db.js";
import { User, Session } from "../models/auth.js";

async function main() {
  const email = process.argv[2]?.trim().toLowerCase();

  if (!email) {
    throw new Error("Please provide an email address.");
  }

  const db = await connectDB();

  try {
    const changed = await db.connection.transaction(
      async (session) => {
        const user = await User.findOne({
          email,
          emailVerifiedAt: { $type: "date" },
        }).session(session);

        if (!user) {
          throw new Error("Verified account not found.");
        }

        if (user.role === "admin") {
          return false;
        }

        await User.updateOne(
          { _id: user._id },
          { $set: { role: "admin" } },
          { session, runValidators: true }
        );

        await Session.deleteMany(
          { userId: user._id },
          { session }
        );

        return true;
      }
    );

    console.log(
      changed
        ? "ADMIN ROLE GRANTED SUCCESSFULLY"
        : "ACCOUNT IS ALREADY AN ADMIN"
    );
  } finally {
    await db.disconnect();
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
