import { model, models, Schema, type InferSchemaType, type Model } from "mongoose";

const ProductSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, index: true },
    brand: { type: String, trim: true },
    category: {
      type: String,
      enum: ["milk", "yoghurt", "ghee", "butter", "other"],
      default: "other",
      index: true,
    },
    customCategory: { type: String, trim: true },
    size: { type: String, trim: true },
    price: { type: Number, required: true, min: 0 },
    unit: { type: String, default: "packet", trim: true },
    stock: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true },
);

ProductSchema.index({ name: "text", brand: "text" });

export type IProduct = InferSchemaType<typeof ProductSchema> & { _id: string };

const Product = (models.Product as Model<IProduct>) || model<IProduct>("Product", ProductSchema);

export default Product;
