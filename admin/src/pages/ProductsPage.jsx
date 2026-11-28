import { SignIn, useAuth } from "@clerk/clerk-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { productsApi } from "../lib/api";
import {
  ImageIcon,
  LoaderIcon,
  PencilIcon,
  PlusIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react";
import { useState } from "react";
import { getStockStatusBadge } from "../lib/utils";

function ProductsPage() {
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

  const { data: products = [], isLoading: productsIsLoading } = useQuery({
    queryKey: ["products"],
    queryFn: productsApi.getAll,
  });

  // Since the controller returns the array directly:
  const productsList = Array.isArray(products) ? products : [];

  const queryClient = useQueryClient();
  const createProductMutation = useMutation({
    mutationFn: productsApi.create,
    onSuccess: () => {
      closeModal();
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });
  const deleteProductMutation = useMutation({
    mutationFn: productsApi.delete,
    onSuccess: () => {
      closeModal();
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });

  const updateProductMutation = useMutation({
    mutationFn: productsApi.update,
    onSuccess: () => {
      closeModal();
      queryClient.invalidateQueries({ queryKey: ["products"] });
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
    //setImages(product.images);
    setImagePreviews(product.images);
    setShowModal(true);
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 3) return alert("Maximum 3 images allowed");

    // revoke previous blob URLs to free memory
    imagePreviews.forEach((url) => {
      if (url.startsWith("blob:")) URL.revokeObjectURL(url);
    });

    setImages(files);
    setImagePreviews(files.map((file) => URL.createObjectURL(file)));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!editingProduct && imagePreviews.length === 0) {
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
    closeModal();
  };

  return (
    <div className="space-y-6">
      {/* Header Section - Arranged for far-right button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Products</h1>
          <p className="text-base-content/70 mt-1">
            Manage your store inventory
          </p>
        </div>

        <button
          className="btn btn-primary gap-2"
          onClick={() => setShowModal(true)}
        >
          <PlusIcon className="w-5 h-5" />
          Add Product
        </button>
      </div>

      {/* PRODUCTS GRID */}
      <div className="grid grid-cols-1 gap-4">
        {productsIsLoading ? (
          <div className="flex items-center justify-center shadow-xl rounded-2xl">
            <LoaderIcon className="w-8 h-8 animate-spin mb-10 " />
          </div>
        ) : productsList.length === 0 ? (
          <div className="text-center py-20 bg-base-100 rounded-box border-2 border-dashed border-base-300">
            <p className="text-base-content/50">No products found</p>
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
                    {/* Image Container */}
                    <div className="avatar">
                      <div className="w-24 h-24 rounded-xl">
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

                    {/* Info Section */}
                    <div className="flex-1 w-full">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="card-title text-lg">{product.name}</h3>
                          <p className="text-base-content/60 text-sm">
                            {product.category}
                          </p>
                        </div>
                        <div className={`badge ${status.class} badge-md`}>
                          {status.text}
                        </div>
                      </div>

                      <div className="flex items-center gap-8 mt-4">
                        <div>
                          <p className="text-xs uppercase opacity-60">Price</p>
                          <p className="font-bold text-lg">
                            GHS {product.price}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs uppercase opacity-60">Stock</p>
                          <p className="font-bold text-lg">
                            {product.stock} units
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex sm:flex-col gap-2">
                      <button
                        className="btn btn-square btn-ghost btn-sm sm:btn-md"
                        onClick={() => handleEdit(product)}
                      >
                        <PencilIcon className="w-5 h-5" />
                      </button>
                      <button
                        className="btn btn-square btn-ghost btn-sm sm:btn-md text-error"
                        onClick={() => {
                          if (confirm("Are you sure?"))
                            deleteProductMutation.mutate(product._id);
                        }}
                        disabled={deleteProductMutation.isPending}
                      >
                        {deleteProductMutation.isPending ? (
                          <span className="loading loading-spinner loading-xs"></span>
                        ) : (
                          <Trash2Icon className="w-5 h-5" />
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

      {/* Modal */}

      <input
        type="checkbox"
        className="modal-toggle"
        checked={showModal}
        readOnly
      />

      <div className="modal">
        <div className="modal-box max-w-2xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-2xl font-bold">
              {editingProduct ? "Edit Product" : "Add Product"}
            </h3>
            <button
              onClick={closeModal}
              className="btn btn-sm btn-circle btn-ghost"
            >
              <XIcon className="w-6 h-6" />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="form-control">
                <label className="label mb-3">
                  <span>Product Name</span>
                </label>
                <input
                  type="text"
                  className="input input-bordered"
                  placeholder="Product Name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  required
                />
              </div>
              <div className="form-control">
                <label className="label mb-3">
                  <span>Category</span>
                </label>
                <select
                  className="select select-bordered"
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value })
                  }
                  required
                >
                  <option disabled value="">
                    Select a category
                  </option>
                  <option value="Home">Home</option>
                  <option value="Electronics">Electronics</option>
                  <option value="Accessories">Accessories</option>
                  <option value="Fashion">Fashion</option>
                  <option value="Sports">Sports</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="form-control">
                <label className="label mb-3">
                  <span>Price</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  className="input input-bordered"
                  placeholder="Price"
                  value={formData.price}
                  onChange={(e) =>
                    setFormData({ ...formData, price: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-control">
                <label className="label mb-3">
                  <span>Stock</span>
                </label>
                <input
                  type="number"
                  className="input input-bordered"
                  placeholder="Stock"
                  value={formData.stock}
                  onChange={(e) =>
                    setFormData({ ...formData, stock: e.target.value })
                  }
                  required
                />
              </div>
            </div>

            <div className="form-control w-full">
              <label className="label mb-3">
                <span>Description</span>
              </label>
              <textarea
                className="textarea textarea-bordered h-32 w-full text-base"
                placeholder="Enter product description..."
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                required
              ></textarea>
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text font-semibold text-base flex items-center gap-2">
                  <ImageIcon className="h-5 w-5" />
                  Product Images
                </span>
                <span className="label-text-alt text-xs opacity-60">
                  Max 3 images
                </span>
              </label>

              <div className="bg-base-200 rounded-xl p-4 border-2 border-dashed border-base-300 hover:border-primary transition-colors">
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageChange}
                  className="file-input file-input-bordered file-input-primary w-full"
                  required={!editingProduct}
                />

                {editingProduct && (
                  <p className="text-xs text-base-content/60 mt-2 text-center">
                    Leave empty to keep current images
                  </p>
                )}
              </div>

              {imagePreviews.length > 0 && (
                <div className="flex gap-2 mt-2">
                  {imagePreviews.map((preview, index) => (
                    <div key={index} className="avatar">
                      <div className="w-20 rounded-lg">
                        <img src={preview} alt={`Preview ${index + 1}`} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="modal-action">
              <button
                type="button"
                onClick={closeModal}
                className="btn"
                disabled={
                  createProductMutation.isPending ||
                  updateProductMutation.isPending
                }
              >
                Cancel
              </button>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={
                  createProductMutation.isPending ||
                  updateProductMutation.isPending
                }
              >
                {createProductMutation.isPending ||
                updateProductMutation.isPending ? (
                  <span className="loading loading-spinner"></span>
                ) : editingProduct ? (
                  "Update Product"
                ) : (
                  "Add Product"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default ProductsPage;
