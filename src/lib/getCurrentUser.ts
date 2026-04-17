import { cookies } from "next/headers";
import { connectDB } from "./db";
import jwt from "jsonwebtoken";
import User from "@/models/User";

export async function getCurrentUser() {
  const token = (await cookies()).get("token")?.value;

  if (!token) {
    return null;
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
      userId: string;
    };
    await connectDB();
    const user = await User.findById(decoded.userId).select("-password");
    return JSON.parse(JSON.stringify(user));
  } catch {
    return null;
  }
}
