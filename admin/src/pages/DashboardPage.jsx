import { useQuery } from "@tanstack/react-query";
import React, { use } from "react";

import { ordersApi, statsApi } from "../lib/api";
import {
  DollarSign,
  Loader,
  Loader2,
  LoaderIcon,
  PackageIcon,
  ShoppingBagIcon,
  UsersIcon,
} from "lucide-react";
import { capitalizeText, formatDate, getOrderStatusBadge } from "../lib/utils";

function DashboardPage() {
  const { data: ordersData, isLoading: ordersIsLoading } = useQuery({
    queryKey: ["orders"],
    queryFn: ordersApi.getAll,
  });

  const { data: statsData, isLoading: statsIsLoading } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: statsApi.getDashboardStats,
  });

  // console.log("statsData:", statsData);

  const recentOrders = ordersData?.orders?.slice(0, 5) || [];

  const statsCard = [
    {
      name: "Total Orders",
      value: statsIsLoading ? (
        <LoaderIcon className="w-8 h-8 animate-spin" />
      ) : (
        `${statsData?.totalOrders || 0} `
      ),

      icon: <ShoppingBagIcon className="w-8 h-8 " />,
    },
    {
      name: "Total Revenue",
      value: statsIsLoading ? (
        <LoaderIcon className="w-8 h-8 animate-spin" />
      ) : (
        ` ${statsData?.totalRevenue?.toFixed(2) || 0}`
      ),
      //color: "bg-green-500",
    },
    {
      name: "Total Customers",
      value: statsIsLoading ? (
        <LoaderIcon className="w-8 h-8 animate-spin" />
      ) : (
        `${statsData?.totalCustomers || 0}`
      ),
      //color: "bg-yellow-500",
      icon: <UsersIcon className="w-8 h-8" />,
    },
    {
      name: "Total Products",
      value: statsIsLoading ? (
        <LoaderIcon className="w-8 h-8 animate-spin" />
      ) : (
        `${statsData?.totalProducts || 0}`
      ),
      //color: "bg-red-500",
      icon: <PackageIcon className="w-8 h-8" />,
    },
  ];

  return (
    <div className="space-y-6">
      {/* stats card */}
      <div className="stats stats-vertical lg:stats-horizontal shadow w-full bg-base-100">
        {statsCard.map((card, index) => (
          <div key={index} className={`stat ${card.color}`}>
            <div className="stat-figure">{card.icon ? card.icon : "GHS"}</div>
            <div className="stat-title">{card.name}</div>
            <div className="stat-value">{card.value}</div>
          </div>
        ))}
      </div>

      {/* recent orders */}
      <div className="card bg-base-100 shadow-xl">
        <div className="card-body">
          <h2 className="card-title">Recent Orders</h2>
          {ordersIsLoading ? (
            <div className="flex items-center justify-center">
              <Loader className="animate-spin" />
            </div>
          ) : recentOrders?.length === 0 ? (
            <div className="text-center py-8 text-base-content/60">
              No recent orders
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table ">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Items</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders?.map((order) => (
                    <tr key={order._id}>
                      {/* Move the ID inside a <td> to fix HTML structure */}
                      <td>
                        <span className="font-medium">
                          #{order?._id.slice(-8).toUpperCase()}
                        </span>
                      </td>

                      <td>
                        <div className="font-medium">
                          {/* Change fullname -> fullName */}
                          {order?.shippingAddress?.fullName}
                          <div className="text-sm opacity-60">
                            {/* Change orderItems -> items */}
                            {order?.items?.length || 0} items
                          </div>
                        </div>
                      </td>

                      <td>
                        <div className="text-sm">
                          {/* Use Optional Chaining ?. to prevent crashes if items is empty */}
                          {order?.items?.[0]?.name}
                          {order?.items?.length > 1 && (
                            <span className="text-sm opacity-60">
                              {" "}
                              + {order.items.length - 1} more
                            </span>
                          )}
                        </div>
                      </td>

                      <td>
                        <span className="font-medium">
                          {/* Handle cases where totalPrice might be missing */}
                          {order?.totalPrice?.toFixed(2) || "0.00"}
                        </span>
                      </td>

                      <td>
                        <div
                          className={`badge ${getOrderStatusBadge(order?.status)}`}
                        >
                          {capitalizeText(order?.status || "Pending")}
                        </div>
                      </td>

                      <td>
                        <span className="text-sm opacity-60">
                          {formatDate(order?.createdAt)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className="card-title">All Orders</p>
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
