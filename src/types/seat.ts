export type Seat = {
  seatNumber: string;
  isBooked: boolean;
  holdExpiresAt?: Date;
  heldBy?: string;
};
