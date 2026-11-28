import {
  QueryClient,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import React from "react";
import { ordersApi } from "../lib/api";
import { formatDate } from "../lib/utils";
import { Loader, LoaderIcon } from "lucide-react";

function OrdersPage() {
  const queryClient = useQueryClient();
  const { data: ordersData, isLoading: ordersIsLoading } = useQuery({
    queryKey: ["orders"],
    queryFn: ordersApi.getAll,
  });

  const orders = ordersData?.orders || [];

  const updateStatusMutation = useMutation({
    mutationFn: ({ orderId, status }) =>
      ordersApi.updateStatus({ orderId, status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
    },
  });

  const handleStatusChange = (orderId, newStatus) => {
    updateStatusMutation.mutate({ orderId: orderId, status: newStatus });
  };
  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold">Orders</h1>
        <p className="text-base-content/70">Manage customer orders</p>
      </div>

      {/* Orders TABLE */}
      <div className="card bg-base-100 shadow-xl">
        <div className="card-body">
          {ordersIsLoading ? (
            <LoaderIcon className="w-8 h-8 animate-spin" />
          ) : orders.length === 0 ? (
            <div className="text-center py-10 text-base-content/70">
              <p className="font-semibold mb-2 text-xl">No orders found</p>
              <p>Orders will appear here once they are placed</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table w-full">
                <thead>
                  <tr>
                    <th className="whitespace-nowrap">Order ID</th>
                    <th className="whitespace-nowrap">Customer</th>
                    <th className="whitespace-nowrap">Items</th>
                    <th className="whitespace-nowrap">Total</th>
                    <th className="whitespace-nowrap">Status</th>
                    <th className="whitespace-nowrap">Date</th>
                  </tr>
                </thead>

                <tbody>
                  {orders.map((order) => {
                    // 1. Change orderItems to items
                    const totalQuantity =
                      order?.items?.reduce(
                        (sum, item) => sum + item.quantity,
                        0,
                      ) || 0; // Fallback to 0 if undefined

                    return (
                      <tr key={order?._id}>
                        <td>
                          <span className="font-medium text-xs">
                            {order._id.slice(-8).toUpperCase()}
                          </span>
                        </td>

                        <td>
                          <div className="font-medium">
                            {order?.shippingAddress?.fullName}
                          </div>
                          <div className="text-sm opacity-60">
                            {order?.shippingAddress?.city},{" "}
                            {order?.shippingAddress?.state}
                          </div>
                        </td>

                        <td>
                          <div className="font-medium">
                            {totalQuantity} items
                          </div>
                          <div className="text-sm opacity-60">
                            {/* 2. Change orderItems to items and use ?. safety */}
                            {order?.items?.[0]?.name}
                            {order?.items?.length > 1 &&
                              ` + ${order.items.length - 1} more items`}
                          </div>
                        </td>

                        <td>${order?.totalPrice?.toFixed(2)}</td>

                        <td>
                          <select
                            className="select select-bordered w-full max-w-xs"
                            value={order?.status}
                            onChange={(e) => {
                              const selectedStatus = e.target.value;
                              handleStatusChange(order._id, selectedStatus);
                            }}
                            disabled={
                              updateStatusMutation.isPending ||
                              updateStatusMutation.isLoading
                            }
                          >
                            <option value="Pending">Pending</option>

                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </td>

                        <td>
                          <span className="text-sm opacity-60">
                            {formatDate(order?.createdAt)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default OrdersPage;
