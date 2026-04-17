"use client";
import { createContext, useContext, useState } from "react";

type User = {
  _id: string;
  email: string;
};

const UserContext = createContext<{
  user: User | null;
  setUser: (user: User | null) => void;
}>({
  user: null,
  setUser: () => {},
});

export const UserProvider = ({
  children,
  user: initialUser,
}: {
  children: React.ReactNode;
  user: User | null;
}) => {
  const [user, setUser] = useState(initialUser);
  return (
    <UserContext.Provider value={{ user, setUser }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);
