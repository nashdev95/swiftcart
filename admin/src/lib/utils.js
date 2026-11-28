export const capitalizeText = (text) => {
  if (!text) return text;
  return text.charAt(0).toUpperCase() + text.slice(1);
};

export const getOrderStatusBadge = (status) => {
  switch (status?.toLowerCase()) {
    case "pending":
      return "badge warning";
    case "shipped":
      return "badge info";
    case "delivered":
      return "badge success";
    case "cancelled":
      return "badge error";
    default:
      return "badge ghost";
  }
};

export const getStockStatusBadge = (stock) => {
  if (stock === 0) return { text: "Out of stock", class: "badge error" };
  if (stock < 5) return { text: "Low stock", class: "badge warning" };
  return { text: "In stock", class: "badge success" };
};

export const formatDate = (dateString) => {
  if (!dateString) return "N/A";

  const date = new Date(dateString);

  // Check if the date is actually valid
  if (isNaN(date.getTime())) return "N/A";

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};
