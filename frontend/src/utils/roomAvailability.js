/**
 * Checks whether an active booking overlaps the requested stay dates.
 * Standard hotel rule: existingCheckIn < requestedCheckOut && existingCheckOut > requestedCheckIn.
 * Cancelled and checked-out bookings do not block availability.
 */
export const hasBookingOverlap = (room, checkIn, checkOut, bookings = []) => {
  if (!room || !checkIn || !checkOut || checkOut <= checkIn) {
    return false;
  }

  return bookings.some((b) => {
    if (b.status === "cancelled" || b.status === "checked_out") return false;
    if (b.roomId !== room.id && b.roomNumber !== room.roomNumber) return false;
    return b.checkInDate < checkOut && b.checkOutDate > checkIn;
  });
};

/**
 * Evaluates room availability for a given check-in/check-out date range,
 * decoupling live operational status from future availability while preserving
 * immediate check-in and maintenance restrictions.
 */
export const getRoomAvailability = (
  room,
  checkIn,
  checkOut,
  bookings = [],
  referenceDate = null
) => {
  if (!room) {
    return {
      available: false,
      reason: "Selected room could not be found.",
    };
  }

  const date = new Date();
const localToday = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const today = referenceDate || localToday;

  // When no dates are selected, fall back to current operational availability
  if (!checkIn || !checkOut) {
    const isOperationalAvailable = room.status === "available";
    return {
      available: isOperationalAvailable,
      reason: isOperationalAvailable
        ? null
        : `Room #${room.roomNumber} is currently ${room.status}. Please select stay dates to check future availability.`,
    };
  }

  if (checkOut <= checkIn) {
    return {
      available: false,
      reason: "Check-out date must be after check-in date.",
    };
  }

  // Block immediate check-in if room is currently occupied, cleaning, or under maintenance
  if (checkIn <= today) {
    if (
      room.status === "occupied" ||
      room.status === "cleaning" ||
      room.status === "maintenance"
    ) {
      return {
        available: false,
        reason: `Room #${room.roomNumber} is currently ${room.status} and unavailable for immediate check-in. Please choose future dates or another room.`,
      };
    }
  }

  // Block stays overlapping a scheduled maintenance window
  if (room.status === "maintenance") {
    const start = room.maintenanceStartDate || today;
    const end = room.maintenanceEndDate;
    const overlapsMaintenance = end
      ? start < checkOut && end > checkIn
      : start < checkOut;

    if (overlapsMaintenance) {
      return {
        available: false,
        reason: `Room #${room.roomNumber} is scheduled for maintenance during the selected dates.`,
      };
    }
  }

  if (hasBookingOverlap(room, checkIn, checkOut, bookings)) {
    return {
      available: false,
      reason: `Room #${room.roomNumber} already has a conflicting reservation for the selected dates. Please choose different dates or another room.`,
    };
  }

  return {
    available: true,
    reason: null,
  };
};

export const isRoomAvailableForDates = (
  room,
  checkIn,
  checkOut,
  bookings = [],
  referenceDate = null
) => {
  return getRoomAvailability(room, checkIn, checkOut, bookings, referenceDate)
    .available;
};
