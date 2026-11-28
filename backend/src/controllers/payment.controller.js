import Stripe from "stripe";
import { ENV } from "../config/env.js";
import { Product } from "../models/product.model.js";
import { User } from "../models/user.model.js";
import { Order } from "../models/order.model.js";

const webhookSecretTest =
  ENV.STRIPE_WEBHOOK_SECRET || process.env.STRIPE_WEBHOOK_SECRET;
const stripe = new Stripe(ENV.STRIPE_SECRET_KEY);

export async function createPaymentIntent(req, res) {
  try {
    const { cartItems, shippingAddress } = req.body;
    const user = req.user; // Ensure your auth middleware populates this

    if (!cartItems || cartItems.length === 0) {
      return res.status(400).json({ message: "No cart items provided" });
    }

    let subtotal = 0;
    const validatedItems = [];

    for (const item of cartItems) {
      const product = await Product.findById(item.product._id || item.product);
      if (!product) {
        return res.status(404).json({ message: `Product not found` });
      }
      if (product.stock < item.quantity) {
        return res
          .status(400)
          .json({ message: `Insufficient stock for ${product.name}` });
      }

      subtotal += product.price * item.quantity;
      validatedItems.push({
        product: product._id.toString(),
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        image: product.images[0],
      });
    }

    const shippingFee = 10;
    const tax = subtotal * 0.09;
    const total = subtotal + shippingFee + tax;

    // Find or create stripe customer using your custom Auth fields
    let customerId = user.stripeCustomerId;

    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        name: `${user.firstName} ${user.lastName}`, // Updated from user.name
        metadata: {
          userId: user._id.toString(),
        },
      });
      customerId = customer.id;
      await User.findByIdAndUpdate(user._id, { stripeCustomerId: customerId });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(total * 100),
      currency: "usd",
      customer: customerId,
      automatic_payment_methods: { enabled: true },
      metadata: {
        userId: user._id.toString(),
        orderItems: JSON.stringify(validatedItems),
        shippingAddress: JSON.stringify(shippingAddress),
        totalPrice: total.toFixed(2),
      },
    });

    res.status(200).json({ clientSecret: paymentIntent.client_secret });
  } catch (error) {
    console.error("Payment Intent Error:", error.message);
    res.status(500).json({ message: "Payment initialization failed" });
  }
}

export async function handleWebhook(req, res) {
  console.log("🔔 Webhook route triggered!");
  const sig = req.headers["stripe-signature"];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecretTest);
  } catch (err) {
    console.error("Webhook signature verification failed:", err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === "payment_intent.succeeded") {
    const paymentIntent = event.data.object;
    console.log("Processing successful payment:", paymentIntent.id);

    try {
      const { userId, orderItems, shippingAddress, totalPrice } =
        paymentIntent.metadata;

      // 1. Idempotency Check
      const existingOrder = await Order.findOne({
        "paymentResult.id": paymentIntent.id,
      });
      if (existingOrder) {
        return res.json({ received: true });
      }
      console.log(
        "DEBUG: Metadata Items Length:",
        paymentIntent.metadata.orderItems.length,
      );
      const parsedAddress = JSON.parse(shippingAddress);
      const parsedItems = JSON.parse(orderItems);

      // 2. Create Order (Using your custom userId reference)
      const order = await Order.create({
        userId: userId,
        items: parsedItems.map((item) => ({
          product: item.product,
          quantity: item.quantity,
          price: item.price,
          name: item.name,
          image: item.image,
        })),
        shippingAddress: {
          fullName:
            parsedAddress.fullName ||
            `${parsedAddress.firstName} ${parsedAddress.lastName}`,
          streetAddress: parsedAddress.streetAddress || parsedAddress.address,
          city: parsedAddress.city,
          zipCode: parsedAddress.zipCode || parsedAddress.postalCode,
          state: parsedAddress.state || parsedAddress.region,
          phoneNumber: parsedAddress.phoneNumber,
        },
        paymentResult: {
          id: paymentIntent.id,
          status: "paid", // Adjusted to typical status strings
        },
        totalPrice: parseFloat(totalPrice),
        isPaid: true,
        paidAt: new Date(),
      });

      // 3. Update product stock
      for (const item of parsedItems) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { stock: -item.quantity },
        });
      }

      console.log("Order created successfully:", order._id);
    } catch (error) {
      console.error("Critical Error in Webhook Order Creation:", error.message);
      // We still return 200 to Stripe so it doesn't keep retrying a broken parse,
      // but you should log this to a monitoring service.
    }
  }

  res.json({ received: true });
}
