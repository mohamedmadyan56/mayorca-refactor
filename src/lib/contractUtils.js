export const hasOverlap = (c, allContracts) => {
  if (!c.checkInDate || !c.checkOutDate || c.isActive === false) return false;
  return allContracts.some(other => {
    if (other.id === c.id || !other.checkInDate || !other.checkOutDate || other.isActive === false) return false;
    return c.checkInDate < other.checkOutDate && c.checkOutDate > other.checkInDate;
  });
};

export const getContractStats = (c, trips) => {
  const total = c.totalRooms || 0;
  const associatedTrips = trips.filter(t =>
    c.city === 'مكة' ? t.meccaContractId === c.id : t.medinaContractId === c.id
  );
  const roomsFromTrips = associatedTrips.reduce((sum, t) => {
    const count = c.city === 'مكة' ? t.makkahRoomsCount : t.medinaRoomsCount;
    return sum + (count || 0);
  }, 0);
  const used = roomsFromTrips + (c.usedRoomsManual || 0);
  const available = Math.max(0, total - used);
  const occupancyPercentage = total > 0 ? Math.round((used / total) * 100) : 0;
  return {
    total,
    used,
    available,
    occupancyPercentage,
    associatedTrips
  };
};
