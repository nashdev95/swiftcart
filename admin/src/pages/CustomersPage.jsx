import { useQuery, useQueryClient } from "@tanstack/react-query";
import React from "react";
import { customersApi } from "../lib/api";
import { LoaderIcon, User, UserIcon } from "lucide-react";
import { formatDate } from "../lib/utils";

function CustomersPage() {
  const { data: customersData, isLoading: customersIsLoading } = useQuery({
    queryKey: ["customers"],
    queryFn: customersApi.getAll,
  });

  const customers = customersData?.customers || [];
  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div>
        <h1 className="text-2xl font-bold">Customers</h1>
        <p className="text-base-content/70 mt-1">
          {customers.length} {customers.length === 1 ? "Customer" : "Customers"}{" "}
          Registered
        </p>
      </div>

      {/* CUSTOMERS TABLE */}
      <div className="card bg-base-100 shadow-xl"></div>
      <div className="card-body">
        {customersIsLoading ? (
          <div className="flex items-center justify-center shadow-xl rounded-2xl">
            <LoaderIcon className="w-8 h-8 animate-spin mb-10 " />
          </div>
        ) : customers.length === 0 ? (
          <div className="text-center py-20 bg-base-100 text-base-content/70 shadow-xl rounded-2xl">
            <p className=" text-xl font-semibold mb-2">No customers found</p>
            <p className=" text-sm">
              Customers will appear here once registered
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto shadow-xl rounded-2xl">
            <table className="table w-full">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Email</th>
                  <th>Addresses</th>
                  <th>Wishlist</th>
                  <th>Joined Date</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer) => (
                  <tr key={customer._id}>
                    <td className="flex items-center gap-3">
                      <div className="avatar">
                        {" "}
                        {/* Removed 'placeholder' here */}
                        <div className="avatar shrink-0 shadow-md">
                          <div className="w-10 h-10 rounded-full bg-primary text-primary-content flex items-center justify-center font-bold shadow-md">
                            {/* Using custom user field */}
                            {customer.firstName?.charAt(0) || "A"}
                          </div>
                        </div>
                      </div>
                      <div className="font-semibold">{customer.name}</div>
                    </td>

                    <td>{customer.email}</td>
                    <td>
                      <div className="badge badge-ghost">
                        {customer.addresses?.length || 0} address(es)
                      </div>
                    </td>
                    <td>
                      <div className="badge badge-ghost">
                        {customer.wishlist?.length || 0} item(s)
                      </div>
                    </td>

                    <td>
                      <span className="text-sm opacity-60">
                        {formatDate(customer.createdAt)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default CustomersPage;
