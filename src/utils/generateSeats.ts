export const generateSeats = (rows = 5, col = 10) => {
  const seats = [];
  for (let i = 0; i < rows; i++) {
    const rowChar = String.fromCharCode(65 + i);
    for (let j = 1; j <= col; j++) {
      seats.push({
        seatNumber: `${rowChar}${j}`,
        isBooked: false,
      });
    }
  }
  return seats;
};
