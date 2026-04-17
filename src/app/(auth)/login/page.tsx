"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/context/UserContext";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const { setUser } = useUser();

  const handleLogin = async () => {
    setLoading(true);

    const res = await fetch("/api/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();

    setLoading(false);
    if (res.ok) {
      setUser(data.user);
      router.push("/"); // or home page
      router.refresh();
    } else {
      alert("Invalid credentials");
    }
  };

  const handleSignup = () => {
    router.push("/signup");
  };
  return (
    <div className="flex h-screen items-center justify-center">
      <div className="w-80 p-6 border rounded">
        <h1 className="text-xl mb-4">Login</h1>

        <input
          className="border w-full p-2 mb-2"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          className="border w-full p-2 mb-2"
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <div className="flex flex-col gap-1">
          <button
            onClick={handleLogin}
            disabled={loading}
            className="bg-green-500 text-white w-full p-2 cursor-pointer"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
          <button
            onClick={handleSignup}
            disabled={loading}
            className="bg-blue-500 text-white w-full p-2 cursor-pointer"
          >
            Sign Up
          </button>
        </div>
      </div>
    </div>
  );
}
