import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { productsApi } from "../lib/api";
import { PlusIcon, PencilIcon, Trash2Icon, Loader2 } from "lucide-react";
import { useState } from "react";

// Helper function for stock status
const getStockStatusBadge = (stock) => {
  if (stock === 0) return { text: "Out of Stock", class: "badge-error" };
  if (stock < 10) return { text: "Low Stock", class: "badge-warning" };
  return { text: "In Stock", class: "badge-success" };
};

function ProductsPageAlt() {
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    stock: "",
    category: "",
    description: "",
  });
  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);

  // 1. Fixed Query Destructuring
  const { data, isLoading } = useQuery({
    queryKey: ["products"],
    queryFn: productsApi.getAll,
  });

  // Extract array safely (Adapting to common API response structures)
  const productsList = data?.products || (Array.isArray(data) ? data : []);

  const createProductMutation = useMutation({
    mutationFn: productsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries(["products"]);
      closeModal();
    },
  });

  const updateProductMutation = useMutation({
    mutationFn: productsApi.update,
    onSuccess: () => {
      queryClient.invalidateQueries(["products"]);
      closeModal();
    },
  });

  // 2. Added Missing Delete Mutation
  const deleteProductMutation = useMutation({
    mutationFn: (id) => productsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(["products"]);
    },
  });

  const closeModal = () => {
    setShowModal(false);
    setEditingProduct(null);
    setFormData({
      name: "",
      price: "",
      stock: "",
      category: "",
      description: "",
    });
    setImages([]);
    setImagePreviews([]);
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      price: product.price.toString(),
      stock: product.stock.toString(),
      category: product.category,
      description: product.description,
    });
    setImagePreviews(product.images || []);
    setShowModal(true);
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 3) {
      alert("You can only upload up to 3 images.");
      return;
    }
    setImages(files);
    const previews = files.map((file) => URL.createObjectURL(file));
    setImagePreviews(previews);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!editingProduct && images.length === 0) {
      return alert("Please upload at least one image.");
    }
    const formDataToSend = new FormData();
    formDataToSend.append("name", formData.name);
    formDataToSend.append("price", formData.price);
    formDataToSend.append("stock", formData.stock);
    formDataToSend.append("category", formData.category);
    formDataToSend.append("description", formData.description);

    if (images.length > 0) {
      images.forEach((image) => {
        formDataToSend.append("images", image);
      });
    }

    if (editingProduct) {
      updateProductMutation.mutate({
        id: editingProduct._id,
        formData: formDataToSend,
      });
    } else {
      createProductMutation.mutate(formDataToSend);
    }
  };

  // 3. Added Loading State to prevent "map of undefined"
  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <span className="loading loading-spinner loading-lg text-primary"></span>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-base-content">Products</h1>
          <p className="mt-1 text-base-content/70">
            Manage your store inventory
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <PlusIcon className="size-5" />
          Add Product
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {productsList.length === 0 ? (
          <div className="py-10 text-center text-base-content/50">
            No products found.
          </div>
        ) : (
          productsList.map((product) => {
            const status = getStockStatusBadge(product.stock);

            return (
              <div
                key={product._id}
                className="card bg-base-100 shadow-sm border border-base-200"
              >
                <div className="card-body p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row items-center gap-6">
                    <div className="avatar">
                      <div className="w-24 h-24 rounded-xl ring ring-base-200 ring-offset-base-100 ring-offset-2">
                        <img
                          src={
                            product.images?.[0] ||
                            "https://placehold.co/400?text=No+Image"
                          }
                          alt={product.name}
                          className="object-cover"
                        />
                      </div>
                    </div>

                    <div className="flex-1 w-full">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="card-title text-lg font-bold">
                            {product.name}
                          </h3>
                          <p className="text-sm text-base-content/60">
                            {product.category}
                          </p>
                        </div>
                        <div className={`badge ${status.class} badge-md`}>
                          {status.text}
                        </div>
                      </div>

                      <div className="flex items-center gap-8 mt-4">
                        <div>
                          <p className="text-xs uppercase tracking-wider text-base-content/50">
                            Price
                          </p>
                          <p className="text-xl font-bold text-primary">
                            ${product.price}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs uppercase tracking-wider text-base-content/50">
                            Stock
                          </p>
                          <p className="text-xl font-semibold">
                            {product.stock} units
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex sm:flex-col gap-2">
                      <button
                        className="btn btn-square btn-ghost btn-md hover:bg-base-200"
                        onClick={() => handleEdit(product)}
                      >
                        <PencilIcon className="size-5" />
                      </button>
                      <button
                        className="btn btn-square btn-ghost btn-md text-error hover:bg-error/10"
                        onClick={() => {
                          if (window.confirm("Delete this product?")) {
                            deleteProductMutation.mutate(product._id);
                          }
                        }}
                        disabled={deleteProductMutation.isPending}
                      >
                        {deleteProductMutation.isPending ? (
                          <span className="loading loading-spinner loading-xs"></span>
                        ) : (
                          <Trash2Icon className="size-5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Note: Ensure your DaisyUI Modal logic is implemented here based on showModal state */}
    </div>
  );
}

export default ProductsPageAlt;
