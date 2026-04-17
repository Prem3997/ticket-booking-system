"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SignupPage() {
  const router = useRouter();

  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  const handleSignup = async () => {
    setLoading(true);

    const res = await fetch("/api/signup", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    setLoading(false);

    if (res.ok) {
      router.push("/login");
    } else {
      alert("Signup failed");
    }
  };

  const handleLogin = () => {
    router.push("/login");
  };

  return (
    <div className="flex h-screen items-center justify-center">
      <div className="w-80 p-6 border rounded">
        <h1 className="text-xl mb-4">Signup</h1>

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
            onClick={handleSignup}
            disabled={loading}
            className="bg-blue-500 text-white w-full p-2 cursor-pointer"
          >
            {loading ? "Creating..." : "Signup"}
          </button>
          <button
            onClick={handleLogin}
            className="bg-green-500 text-white w-full p-2 cursor-pointer"
          >
            Log In
          </button>
        </div>
      </div>
    </div>
  );
}
