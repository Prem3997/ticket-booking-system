"use client";

import { useUser } from "@/context/UserContext";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function NavBar() {
  const router = useRouter();
  const { user, setUser } = useUser();
  const handleLogout = async () => {
    await fetch("/api/logout", {
      method: "POST",
    });
    setUser(null);
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="flex justify-between p-4 border-4">
      <h1>Ticket Booking Application</h1>
      {user ? (
        <div className="flex gap-4">
          <p>{user?.email}</p>
          <Link href="/bookings">My Bookings</Link>
          <button
            onClick={handleLogout}
            className="text-red-500 cursor-pointer hover:underline"
          >
            Logout
          </button>
        </div>
      ) : (
        <Link href="/login" className="cursor-pointer">
          Login
        </Link>
      )}
    </div>
  );
}
