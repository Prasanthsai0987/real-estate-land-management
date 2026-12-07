export const STATUS = {
  AVAILABLE: { label: 'Available', box: 'bg-green-500/55 border-green-700', chip: 'bg-green-100 text-green-800' },
  BOOKED: { label: 'Booked', box: 'bg-amber-400/65 border-amber-700', chip: 'bg-amber-100 text-amber-800' },
  SOLD: { label: 'Sold', box: 'bg-red-500/60 border-red-800', chip: 'bg-red-100 text-red-800' },
};
export const money = (n) => (n == null ? '-' : '₹' + Number(n).toLocaleString('en-IN'));
export const imageSrc = (u) => u || '/layouts/soma-sai-gardens.png';
export const mapsEmbed = (lat, lng) => `https://maps.google.com/maps?q=${lat},${lng}&z=15&output=embed`;
export const mapsLink = (lat, lng) => `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
