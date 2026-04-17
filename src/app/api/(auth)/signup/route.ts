import { connectDB } from "@/lib/db";
import User from "@/models/User";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  await connectDB();
  const { email, password } = await req.json();

  const existingUser = await User.findOne({ email });
  
  if (existingUser) {
    return Response.json({ error: "User Exists" }, { status: 400 });
  }
  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await User.create({
    email,
    password: hashedPassword,
  });

  return Response.json({ id: user._id, email: user.email });
}
