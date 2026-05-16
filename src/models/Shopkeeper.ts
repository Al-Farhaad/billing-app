import { model, models, Schema, type InferSchemaType, type Model } from "mongoose";

const ShopkeeperSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, index: true },
    shopName: { type: String, required: true, trim: true, index: true },
    phone: { type: String, required: true, trim: true },
    address: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },
    totalDue: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);

ShopkeeperSchema.index({ name: "text", shopName: "text", phone: "text" });

export type IShopkeeper = InferSchemaType<typeof ShopkeeperSchema> & { _id: string };

const Shopkeeper =
  (models.Shopkeeper as Model<IShopkeeper>) || model<IShopkeeper>("Shopkeeper", ShopkeeperSchema);

export default Shopkeeper;
