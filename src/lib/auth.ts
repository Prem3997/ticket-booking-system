import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

export const getUserFromToken = async () => {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  if (!token) return null;
  try {
    return jwt.verify(token, process.env.JWT_SECRET!) as {
      userId: string;
    };
  } catch {
    return null;
  }
};
